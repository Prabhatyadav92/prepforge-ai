import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchQuizMeta = createAsyncThunk(
  'quiz/fetchMeta',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/quizzes/meta');
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load quiz metadata'));
    }
  }
);

export const generateQuiz = createAsyncThunk(
  'quiz/generate',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/quizzes/generate', payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to generate quiz'));
    }
  }
);

export const fetchQuizHistory = createAsyncThunk(
  'quiz/fetchHistory',
  async ({ page = 1, mode = 'all' } = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/quizzes/attempts', {
        params: { page, limit: 8, mode },
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load attempt history'));
    }
  }
);

export const fetchAttempt = createAsyncThunk(
  'quiz/fetchAttempt',
  async (attemptId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/quizzes/attempts/${attemptId}`);
      return data.data.attempt;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load quiz attempt'));
    }
  }
);

export const checkPracticeQuestion = createAsyncThunk(
  'quiz/checkPracticeQuestion',
  async ({ attemptId, questionId, selectedOptions }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/quizzes/attempts/${attemptId}/check`, {
        questionId,
        selectedOptions,
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to verify answer'));
    }
  }
);

export const submitQuizAttempt = createAsyncThunk(
  'quiz/submitAttempt',
  async ({ attemptId, answers, markedForReview, expired = false }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/quizzes/attempts/${attemptId}/submit`, {
        answers,
        markedForReview,
        expired,
      });
      return data.data.attempt;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to submit assessment'));
    }
  }
);

const quizSlice = createSlice({
  name: 'quiz',
  initialState: {
    meta: null,
    history: [],
    historyPagination: null,
    activeAttempt: null,
    loadingMeta: false,
    generating: false,
    loadingAttempt: false,
    submitting: false,
    checkingId: null,
    error: null,
  },
  reducers: {
    clearActiveAttempt(state) {
      state.activeAttempt = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuizMeta.pending, (state) => {
        state.loadingMeta = true;
      })
      .addCase(fetchQuizMeta.fulfilled, (state, action) => {
        state.loadingMeta = false;
        state.meta = action.payload;
      })
      .addCase(fetchQuizMeta.rejected, (state, action) => {
        state.loadingMeta = false;
        state.error = action.payload;
      })
      .addCase(generateQuiz.pending, (state) => {
        state.generating = true;
        state.error = null;
      })
      .addCase(generateQuiz.fulfilled, (state) => {
        state.generating = false;
      })
      .addCase(generateQuiz.rejected, (state, action) => {
        state.generating = false;
        state.error = action.payload;
      })
      .addCase(fetchQuizHistory.fulfilled, (state, action) => {
        state.history = action.payload.attempts;
        state.historyPagination = action.payload.pagination;
      })
      .addCase(fetchAttempt.pending, (state) => {
        state.loadingAttempt = true;
        state.error = null;
      })
      .addCase(fetchAttempt.fulfilled, (state, action) => {
        state.loadingAttempt = false;
        state.activeAttempt = action.payload;
      })
      .addCase(fetchAttempt.rejected, (state, action) => {
        state.loadingAttempt = false;
        state.error = action.payload;
      })
      .addCase(checkPracticeQuestion.pending, (state, action) => {
        state.checkingId = action.meta.arg.questionId;
      })
      .addCase(checkPracticeQuestion.fulfilled, (state, action) => {
        state.checkingId = null;
        if (!state.activeAttempt) return;
        const { questionId, isCorrect, correctAnswers, explanation, commonMistakes } =
          action.payload;
        state.activeAttempt.questions = state.activeAttempt.questions.map((q) =>
          q._id === questionId
            ? {
                ...q,
                checkedInPractice: true,
                isCorrect,
                correctAnswers,
                explanation,
                commonMistakes,
              }
            : q
        );
      })
      .addCase(checkPracticeQuestion.rejected, (state) => {
        state.checkingId = null;
      })
      .addCase(submitQuizAttempt.pending, (state) => {
        state.submitting = true;
      })
      .addCase(submitQuizAttempt.fulfilled, (state, action) => {
        state.submitting = false;
        state.activeAttempt = action.payload;
      })
      .addCase(submitQuizAttempt.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const { clearActiveAttempt } = quizSlice.actions;
export default quizSlice.reducer;
