import { Router } from 'express';
import * as users from '../controllers/user.controller';
import { authenticate, requireAdmin } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParams } from '../validators/common';
import { setAdminBody } from '../validators/user';

const router = Router();

// user management is admin-only
router.use(authenticate, requireAdmin);

router.get('/', users.getAllUsers);
router.get('/:id', validate({ params: idParams }), users.getUserById);
router.patch('/:id/admin', validate({ params: idParams, body: setAdminBody }), users.setUserAdmin);
router.delete('/:id', validate({ params: idParams }), users.deleteUser);

export default router;
