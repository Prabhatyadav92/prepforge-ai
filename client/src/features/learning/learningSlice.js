import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchSubjects = createAsyncThunk(
  'learning/fetchSubjects',
  async (category = 'All', { rejectWithValue }) => {
    try {
      const params = category && category !== 'All' ? { category } : {};
      const { data } = await api.get('/subjects', { params });
      return data.data.subjects;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch subjects'));
    }
  }
);

export const fetchSubjectTopics = createAsyncThunk(
  'learning/fetchSubjectTopics',
  async ({ subjectSlug, difficulty = 'All', search = '', page = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/subjects/${subjectSlug}/topics`, {
        params: { difficulty, search, page },
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch subject topics'));
    }
  }
);

export const fetchTopicDetail = createAsyncThunk(
  'learning/fetchTopicDetail',
  async ({ subjectSlug, topicSlug }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/topics/${topicSlug}`, {
        params: subjectSlug ? { subject: subjectSlug } : {},
      });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load topic'));
    }
  }
);

export const toggleCompleteTopic = createAsyncThunk(
  'learning/toggleComplete',
  async (topicId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/topics/${topicId}/complete`);
      return { topicId, ...data.data };
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to update topic completion'));
    }
  }
);

export const toggleBookmarkTopic = createAsyncThunk(
  'learning/toggleBookmark',
  async (topicId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/topics/${topicId}/bookmark`);
      return { topicId, ...data.data };
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to update bookmark'));
    }
  }
);

export const fetchBookmarkedTopics = createAsyncThunk(
  'learning/fetchBookmarks',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/topics/bookmarks');
      return data.data.topics;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load bookmarks'));
    }
  }
);

export const searchCatalog = createAsyncThunk(
  'learning/searchCatalog',
  async (q, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/topics/search', { params: { q } });
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Search failed'));
    }
  }
);

const learningSlice = createSlice({
  name: 'learning',
  initialState: {
    subjects: [],
    currentSubject: null,
    subjectTopics: [],
    topicDetail: null,
    bookmarks: [],
    searchResults: null,
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {
    clearSearchResults(state) {
      state.searchResults = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.subjects = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSubjectTopics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubjectTopics.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSubject = action.payload.subject;
        state.subjectTopics = action.payload.topics;
      })
      .addCase(fetchSubjectTopics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchTopicDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchTopicDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.topicDetail = action.payload;
      })
      .addCase(fetchTopicDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      })
      .addCase(toggleCompleteTopic.fulfilled, (state, action) => {
        const { topicId, isCompleted } = action.payload;
        if (state.topicDetail?.topic?._id === topicId) {
          state.topicDetail.topic.isCompleted = isCompleted;
        }
        state.subjectTopics = state.subjectTopics.map((t) =>
          t._id === topicId ? { ...t, isCompleted } : t
        );
        if (state.topicDetail?.outline) {
          state.topicDetail.outline = state.topicDetail.outline.map((t) =>
            t._id === topicId ? { ...t, isCompleted } : t
          );
        }
      })
      .addCase(toggleBookmarkTopic.fulfilled, (state, action) => {
        const { topicId, isBookmarked } = action.payload;
        if (state.topicDetail?.topic?._id === topicId) {
          state.topicDetail.topic.isBookmarked = isBookmarked;
        }
        state.subjectTopics = state.subjectTopics.map((t) =>
          t._id === topicId ? { ...t, isBookmarked } : t
        );
        if (!isBookmarked) {
          state.bookmarks = state.bookmarks.filter((b) => b._id !== topicId);
        }
      })
      .addCase(fetchBookmarkedTopics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookmarkedTopics.fulfilled, (state, action) => {
        state.loading = false;
        state.bookmarks = action.payload;
      })
      .addCase(fetchBookmarkedTopics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(searchCatalog.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      });
  },
});

export const { clearSearchResults } = learningSlice.actions;
export default learningSlice.reducer;
