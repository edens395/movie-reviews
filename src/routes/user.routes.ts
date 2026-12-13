import { Router } from 'express';
import * as users from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParams, paginationQuery } from '../validators/common';
import { roleBody } from '../validators/user';

const router = Router();

// user management is admin-only
router.use(authenticate, authorize('admin'));

router.get('/', validate({ query: paginationQuery }), users.list);
router.get('/:id', validate({ params: idParams }), users.getOne);
router.patch('/:id/role', validate({ params: idParams, body: roleBody }), users.updateRole);
router.delete('/:id', validate({ params: idParams }), users.remove);

export default router;
