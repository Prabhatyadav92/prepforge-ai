import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { extractErrorMessage } from '../../services/api.js';

export const fetchDashboardOverview = createAsyncThunk(
  'dashboard/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/dashboard/overview');
      return data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to load dashboard'));
    }
  }
);

export const updateDailyTargets = createAsyncThunk(
  'dashboard/updateDailyTargets',
  async (targets, { rejectWithValue }) => {
    try {
      const { data } = await api.patch('/dashboard/daily-targets', targets);
      return data.data.dailyGoal;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to update daily targets'));
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    overview: null,
    loading: false,
    updatingTargets: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.overview = action.payload;
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateDailyTargets.pending, (state) => {
        state.updatingTargets = true;
      })
      .addCase(updateDailyTargets.fulfilled, (state, action) => {
        state.updatingTargets = false;
        if (state.overview) {
          state.overview.dailyGoal = action.payload;
        }
      })
      .addCase(updateDailyTargets.rejected, (state) => {
        state.updatingTargets = false;
      });
  },
});

export default dashboardSlice.reducer;
