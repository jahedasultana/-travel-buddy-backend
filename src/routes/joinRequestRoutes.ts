import express from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js';
import {
    createRequest,
    getPlanRequests,
    respondToRequest,
    getUserRequests,
    getAllRequests,
    deleteRequest,
    getRequestsForUserPlans
} from '../controllers/joinRequestController.js';

const router = express.Router();

router.post('/', authenticateUser, createRequest);
router.get('/', authenticateUser, getAllRequests); // Admin only (checked in controller)
router.get('/plan/:planId', authenticateUser, getPlanRequests);
router.put('/:requestId/respond', authenticateUser, respondToRequest);
router.put('/:requestId', authenticateUser, respondToRequest); // Keep for backward compatibility
router.get('/my-requests', authenticateUser, getUserRequests);
router.get('/my', authenticateUser, getUserRequests); // Alias for frontend compatibility
router.get('/my-received-requests', authenticateUser, getRequestsForUserPlans);
router.get('/for-my-plans', authenticateUser, getRequestsForUserPlans); // Alias for frontend compatibility
router.delete('/:requestId', authenticateUser, deleteRequest);

export default router;
