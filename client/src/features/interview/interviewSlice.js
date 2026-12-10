import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchInterviewSessions = createAsyncThunk(
  'interview/fetchSessions',
  async ({ page = 1 } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/interviews/sessions', {
        params: { page, limit: 10 },
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load interview sessions'));
    }
  }
);

export const startInterviewSession = createAsyncThunk(
  'interview/startSession',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/interviews/sessions', payload);
      return data.data.session;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to start interview'));
    }
  }
);

export const fetchInterviewDetail = createAsyncThunk(
  'interview/fetchDetail',
  async (sessionId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/interviews/sessions/${sessionId}`);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load interview room'));
    }
  }
);

export const submitInterviewAnswer = createAsyncThunk(
  'interview/submitAnswer',
  async ({ sessionId, answer, inputMode, responseTimeSeconds }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/interviews/sessions/${sessionId}/respond`, {
        answer,
        inputMode,
        responseTimeSeconds,
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to submit answer'));
    }
  }
);

export const endInterviewSession = createAsyncThunk(
  'interview/endSession',
  async (sessionId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/interviews/sessions/${sessionId}/end`);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to generate report'));
    }
  }
);

const interviewSlice = createSlice({
  name: 'interview',
  initialState: {
    sessions: [],
    activeSession: null,
    responses: [],
    lastEvaluation: null,
    loadingList: false,
    starting: false,
    loadingDetail: false,
    responding: false,
    ending: false,
    error: null,
  },
  reducers: {
    clearActiveInterview(state) {
      state.activeSession = null;
      state.responses = [];
      state.lastEvaluation = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInterviewSessions.pending, (state) => {
        state.loadingList = true;
      })
      .addCase(fetchInterviewSessions.fulfilled, (state, action) => {
        state.loadingList = false;
        state.sessions = action.payload.sessions;
      })
      .addCase(fetchInterviewSessions.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload;
      })
      .addCase(startInterviewSession.pending, (state) => {
        state.starting = true;
        state.error = null;
      })
      .addCase(startInterviewSession.fulfilled, (state, action) => {
        state.starting = false;
        state.activeSession = action.payload;
        state.responses = [];
        state.lastEvaluation = null;
      })
      .addCase(startInterviewSession.rejected, (state, action) => {
        state.starting = false;
        state.error = action.payload;
      })
      .addCase(fetchInterviewDetail.pending, (state) => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchInterviewDetail.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.activeSession = action.payload.session;
        state.responses = action.payload.responses || [];
      })
      .addCase(fetchInterviewDetail.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload;
      })
      .addCase(submitInterviewAnswer.pending, (state) => {
        state.responding = true;
        state.error = null;
      })
      .addCase(submitInterviewAnswer.fulfilled, (state, action) => {
        state.responding = false;
        state.activeSession = action.payload.session;
        if (action.payload.responses) {
          state.responses = action.payload.responses;
        }
        if (action.payload.lastEvaluation) {
          state.lastEvaluation = action.payload.lastEvaluation;
        }
      })
      .addCase(submitInterviewAnswer.rejected, (state, action) => {
        state.responding = false;
        state.error = action.payload;
      })
      .addCase(endInterviewSession.pending, (state) => {
        state.ending = true;
      })
      .addCase(endInterviewSession.fulfilled, (state, action) => {
        state.ending = false;
        state.activeSession = action.payload.session;
        state.responses = action.payload.responses || [];
      })
      .addCase(endInterviewSession.rejected, (state, action) => {
        state.ending = false;
        state.error = action.payload;
      });
  },
});

export const { clearActiveInterview } = interviewSlice.actions;
export default interviewSlice.reducer;
