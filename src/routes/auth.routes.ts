import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { loginBody, registerBody } from '../validators/auth';

const router = Router();

router.post('/register', validate({ body: registerBody }), auth.register);
router.post('/login', validate({ body: loginBody }), auth.login);
router.get('/me', authenticate, auth.me);

export default router;
