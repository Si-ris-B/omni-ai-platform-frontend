import React, { useState, useRef } from 'react';
import WavesurferPlayer from '@wavesurfer/react';
import { Button } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, FileOutlined } from '@ant-design/icons';



const getYouTubeEmbedUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11)
      ? `https://www.youtube.com/embed/${match[2]}`
      : url;
};

const FilePreview = ({ file }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const wavesurferRef = useRef(null);

    const onReady = (ws) => {
        wavesurferRef.current = ws;
    };

    const onPlayPause = () => {
        wavesurferRef.current && wavesurferRef.current.playPause();
    };

    switch (file.file_type?.toLowerCase()) {
        case 'image':
            return (
              <>
                  <img src={file.file} alt={file.original_filename} />
              </>
            );

        case 'video':
            return (
              <>
                  <video src={file.file} controls />
              </>
            );

        case 'audio':
            return (
              <>
                <WavesurferPlayer
                        height={100}
                        waveColor="#cccccc"
                        progressColor="#333333"
                        url={file.file}
                        onReady={onReady}
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                      />
                      <div style={{ textAlign: 'center', marginTop: '10px' }}>
                          <Button
                            icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                            onClick={onPlayPause}
                          >
                              {isPlaying ? 'Pause' : 'Play'}
                          </Button>
                      </div>
                  </>
            );

        case 'youtube':
            return (
              <>
                  <iframe
                    src={getYouTubeEmbedUrl(file.youtube_url)}
                    title={file.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
              </>
            );

        default:
            return (
              <>
                  <>
                      <FileOutlined />
                  </>
              </>
            );
    }
};

export default FilePreview;
