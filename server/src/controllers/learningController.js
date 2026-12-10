import { asyncHandler } from '../utils/asyncHandler.js';
import {
  checkTopicMcqAnswer,
  getBookmarkedTopics,
  getTopicDetail,
  listSubjectsWithProgress,
  listTopicsBySubjectSlug,
  listQABank,
  searchLearningCatalog,
  toggleTopicBookmark,
  toggleTopicComplete,
} from '../services/learningService.js';

export const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await listSubjectsWithProgress(req.user._id, {
    category: req.query.category,
  });
  res.json({
    success: true,
    data: { subjects },
  });
});

export const getSubjectTopics = asyncHandler(async (req, res) => {
  const result = await listTopicsBySubjectSlug(req.user._id, req.params.slug, req.query);
  res.json({
    success: true,
    data: result,
  });
});

export const getTopicByIdOrSlug = asyncHandler(async (req, res) => {
  const result = await getTopicDetail(
    req.user._id,
    req.params.idOrSlug,
    req.query.subject
  );
  res.json({
    success: true,
    data: result,
  });
});

export const completeTopic = asyncHandler(async (req, res) => {
  const result = await toggleTopicComplete(req.user._id, req.params.id);
  res.json({
    success: true,
    message: result.isCompleted
      ? 'Topic marked as completed.'
      : 'Topic marked as incomplete.',
    data: result,
  });
});

export const bookmarkTopic = asyncHandler(async (req, res) => {
  const result = await toggleTopicBookmark(req.user._id, req.params.id);
  res.json({
    success: true,
    message: result.isBookmarked
      ? 'Added to revision bookmarks.'
      : 'Removed from revision bookmarks.',
    data: result,
  });
});

export const getBookmarks = asyncHandler(async (req, res) => {
  const topics = await getBookmarkedTopics(req.user._id);
  res.json({
    success: true,
    data: { topics },
  });
});

export const searchCatalog = asyncHandler(async (req, res) => {
  const result = await searchLearningCatalog(req.query.q, {
    page: req.query.page,
    limit: req.query.limit,
  });
  res.json({
    success: true,
    data: result,
  });
});

export const checkTopicMcq = asyncHandler(async (req, res) => {
  const { questionId, selectedOptions } = req.body;
  const result = await checkTopicMcqAnswer(
    req.params.id,
    questionId,
    selectedOptions
  );
  res.json({
    success: true,
    data: result,
  });
});

export const getQABank = asyncHandler(async (req, res) => {
  const result = await listQABank(req.query);
  res.json({
    success: true,
    data: {
      questions: result.items,
      pagination: result.pagination,
    },
  });
});
