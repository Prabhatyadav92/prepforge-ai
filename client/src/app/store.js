import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice.js';
import dashboardReducer from '../features/dashboard/dashboardSlice.js';
import learningReducer from '../features/learning/learningSlice.js';
import quizReducer from '../features/quiz/quizSlice.js';
import interviewReducer from '../features/interview/interviewSlice.js';
import codingReducer from '../features/coding/codingSlice.js';
import adminReducer from '../features/admin/adminSlice.js';

const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    learning: learningReducer,
    quiz: quizReducer,
    interview: interviewReducer,
    coding: codingReducer,
    admin: adminReducer,
  },
});

export default store;
