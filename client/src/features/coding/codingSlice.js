import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchCodingProblems = createAsyncThunk(
  'coding/fetchProblems',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/coding/problems', { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load coding problems'));
    }
  }
);

export const fetchProblemDetail = createAsyncThunk(
  'coding/fetchProblemDetail',
  async (slug, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/coding/problems/${slug}`);
      return data.data.problem;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load problem'));
    }
  }
);

export const fetchSubmissions = createAsyncThunk(
  'coding/fetchSubmissions',
  async (slug, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/coding/problems/${slug}/submissions`);
      return data.data.submissions;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load submissions'));
    }
  }
);

export const runSampleCode = createAsyncThunk(
  'coding/runSample',
  async ({ slug, language, code }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/coding/problems/${slug}/run`, {
        language,
        code,
      });
      return data.data.result;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Sandbox execution failed'));
    }
  }
);

export const submitSolutionCode = createAsyncThunk(
  'coding/submitSolution',
  async ({ slug, language, code }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/coding/problems/${slug}/submit`, {
        language,
        code,
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Submission failed'));
    }
  }
);

const codingSlice = createSlice({
  name: 'coding',
  initialState: {
    problems: [],
    pagination: null,
    stats: { totalSolved: 0, totalPublished: 0, categoryCounts: {} },
    currentProblem: null,
    submissions: [],
    executionOutput: null,
    loadingList: false,
    loadingDetail: false,
    running: false,
    submitting: false,
    error: null,
    execError: null,
  },
  reducers: {
    clearExecutionOutput(state) {
      state.executionOutput = null;
      state.execError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCodingProblems.pending, (state) => {
        state.loadingList = true;
        state.error = null;
      })
      .addCase(fetchCodingProblems.fulfilled, (state, action) => {
        state.loadingList = false;
        state.problems = action.payload.problems;
        state.pagination = action.payload.pagination || null;
        state.stats = action.payload.stats || {
          totalSolved: 0,
          totalPublished: 0,
          categoryCounts: {},
        };
      })
      .addCase(fetchCodingProblems.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload;
      })
      .addCase(fetchProblemDetail.pending, (state) => {
        state.loadingDetail = true;
        state.error = null;
        state.executionOutput = null;
        state.execError = null;
      })
      .addCase(fetchProblemDetail.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.currentProblem = action.payload;
      })
      .addCase(fetchProblemDetail.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload;
      })
      .addCase(fetchSubmissions.fulfilled, (state, action) => {
        state.submissions = action.payload;
      })
      .addCase(runSampleCode.pending, (state) => {
        state.running = true;
        state.execError = null;
      })
      .addCase(runSampleCode.fulfilled, (state, action) => {
        state.running = false;
        state.executionOutput = action.payload;
      })
      .addCase(runSampleCode.rejected, (state, action) => {
        state.running = false;
        state.execError = action.payload;
      })
      .addCase(submitSolutionCode.pending, (state) => {
        state.submitting = true;
        state.execError = null;
      })
      .addCase(submitSolutionCode.fulfilled, (state, action) => {
        state.submitting = false;
        const { submission, isSolved } = action.payload;
        state.executionOutput = {
          isSampleRun: false,
          status: submission.status,
          ...submission.executionResult,
        };
        if (state.currentProblem) {
          state.currentProblem.isSolved = isSolved;
        }
        state.submissions = [submission, ...state.submissions];
      })
      .addCase(submitSolutionCode.rejected, (state, action) => {
        state.submitting = false;
        state.execError = action.payload;
      });
  },
});

export const { clearExecutionOutput } = codingSlice.actions;
export default codingSlice.reducer;
