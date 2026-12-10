import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchAdminStats = createAsyncThunk(
  'admin/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/stats');
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load platform analytics'));
    }
  }
);

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/users', { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load users'));
    }
  }
);

export const updateAdminUser = createAsyncThunk(
  'admin/updateUser',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}`, updates);
      return data.data.user;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to update user'));
    }
  }
);

export const fetchAdminSubjects = createAsyncThunk(
  'admin/fetchSubjects',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/subjects');
      return data.data.subjects;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load subjects'));
    }
  }
);

export const fetchAdminTopics = createAsyncThunk(
  'admin/fetchTopics',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/topics', { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load topics'));
    }
  }
);

export const fetchAdminQuestions = createAsyncThunk(
  'admin/fetchQuestions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/questions', { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load questions'));
    }
  }
);

export const fetchAdminCoding = createAsyncThunk(
  'admin/fetchCoding',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/coding-problems', { params });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load coding problems'));
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: null,
    users: [],
    subjects: [],
    topics: [],
    questions: [],
    codingProblems: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.users = action.payload.users;
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        state.users = state.users.map((u) =>
          (u._id || u.id) === (action.payload.id || action.payload._id)
            ? { ...u, ...action.payload }
            : u
        );
      })
      .addCase(fetchAdminSubjects.fulfilled, (state, action) => {
        state.subjects = action.payload;
      })
      .addCase(fetchAdminTopics.fulfilled, (state, action) => {
        state.topics = action.payload.topics;
      })
      .addCase(fetchAdminQuestions.fulfilled, (state, action) => {
        state.questions = action.payload.questions;
      })
      .addCase(fetchAdminCoding.fulfilled, (state, action) => {
        state.codingProblems = action.payload.problems;
      });
  },
});

export default adminSlice.reducer;
