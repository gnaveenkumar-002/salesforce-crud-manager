import { Router } from 'express';
import { login, callback, status, logout, debugInstance } from '../controllers/authController.js';
const router = Router();
router.get('/login', login);
router.get('/callback', callback);
router.get('/status', status);
router.post('/logout', logout);
router.get('/debug-instance', debugInstance);
export default router;
