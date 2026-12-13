import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { loginBody, signupBody } from '../validators/auth';

const router = Router();

router.post('/signup', validate({ body: signupBody }), auth.signup);
router.post('/login', validate({ body: loginBody }), auth.login);
router.get('/current-user', authenticate, auth.getCurrentUser);

export default router;
