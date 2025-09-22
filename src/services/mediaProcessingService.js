import apiClient from './apiClient.jsx';

const STT_API_PATH = '/api/v1/stt';
const YOUTUBE_API_PATH = '/api/v1/youtube';


const mediaProcessingService = {
  /**
   * A unified function to process media from a file upload or YouTube URL.
   * This calls the robust backend '/stt/process/' endpoint.
   * @param {object} media - The media object from the component's state. It must contain a `type` ('youtube' or 'upload') and a `fileObject` for uploads.
   * @param {string} format - The desired output format ('srt' or 'txt').
   * @returns {Promise} A promise that resolves with the API response containing the transcript.
   */
  processMedia: (mediaForProcessing, format) => {
    const formData = new FormData();

    // This is the "source type" for the /stt/process endpoint.
    // It's correctly set to 'upload' or 'youtube'.
    formData.append('source_type', mediaForProcessing.type);
    formData.append('output_format', format);

    if (mediaForProcessing.type === 'upload') {
      const fileObject = mediaForProcessing.fileObject;

      // Append the actual file
      formData.append('file', fileObject);

      // --- THIS IS THE FIX ---
      // We derive the file_type from the file's MIME type, not from mediaForProcessing.type.
      // This ensures we send 'audio' or 'video' to the backend model.
      const fileType = fileObject.type.includes('audio') ? 'audio' : 'video';
      formData.append('file_type', fileType);
      // -------------------------

      // Append the timestamp
      formData.append('last_modified_timestamp', fileObject.lastModified);

    } else { // 'youtube'
      formData.append('url', mediaForProcessing.url);
    }

    return apiClient.post(`${STT_API_PATH}/process/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 3600000 // 1 hour
    });
  },

  /**
   * Placeholder for the translation feature.
   */
  translateFile: (fileId, format) => {
    // This would eventually be integrated into processMedia or be its own endpoint
    return Promise.reject({ response: { data: { error: "Translation feature not yet implemented." } } });
  },

  /**
   * HELPER for the YouTube UX. This is the 'prepare' endpoint.
   * Its ONLY job is to download audio from a YouTube URL and return the
   * server-side file details, so the frontend can display a waveform.
   *
   * @param {string} url - The YouTube video URL.
   */
  prepareYoutubeAudio: (url) => {
    return apiClient.post(`${YOUTUBE_API_PATH}/prepare/`, { url });
  },
};

export default mediaProcessingService;