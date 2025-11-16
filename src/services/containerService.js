// FILE: src/services/containerService.js

import apiClient from './apiClient.jsx';

// Define the API path for the generic container management feature
const CONTAINER_API_PATH = '/api/v1/containers';
const STT_API_PATH = '/api/v1/stt';

const containerService = {
  // --- EXISTING CONTAINER METHODS ---
  getContainerStatus: (containerName) => {
    return apiClient.get(`${CONTAINER_API_PATH}/${containerName}/status/`);
  },
  controlContainer: (containerName, action) => {
    return apiClient.post(`${CONTAINER_API_PATH}/control/`, { service_name: containerName, action: action });
  },
  getExternalServices: (serviceType = null) => {
    const params = {};
    if (serviceType) {
      params.service_type = serviceType;
    }
    return apiClient.get(`${CONTAINER_API_PATH}/services/`, { params });
  },

  // --- EXISTING SETTINGS METHODS ---
  getTranscriptionSettings: () => {
    return apiClient.get(`${STT_API_PATH}/settings/transcription/`);
  },
  updateTranscriptionSettings: (settings) => {
    return apiClient.put(`${STT_API_PATH}/settings/transcription/`, settings);
  },
  getModelSettings: (serviceName) => {
    return apiClient.get(`${STT_API_PATH}/settings/model/${serviceName}/`);
  },
  updateModelSettings: (serviceName, settings) => {
    return apiClient.put(`${STT_API_PATH}/settings/model/${serviceName}/`, settings);
  },

  // --- NEWLY ADDED METHODS FOR MODEL CONTROL ---

  /**
   * Fetches the application-level status from the STT service itself
   * (e.g., if the model is loaded).
   * @param {string} serviceName - The machine_name of the service.
   */
  getSTTServiceStatus: (serviceName) => {
    return apiClient.get(`${STT_API_PATH}/${serviceName}/status/`);
  },

  /**
   * Sends a command to load or unload the model on the STT service.
   * @param {string} serviceName - The machine_name of the service.
   * @param {'load' | 'unload'} action - The action to perform.
   */
  controlSTTModel: (serviceName, action) => {
    return apiClient.post(`${STT_API_PATH}/${serviceName}/model/${action}/`);
  },
};

export default containerService;