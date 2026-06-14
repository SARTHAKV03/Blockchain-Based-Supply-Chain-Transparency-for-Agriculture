import { Router } from 'express';
import {
  createAddress,
  listAddresses,
  getAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/address.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createAddressValidator,
  listAddressesValidator,
  getAddressValidator,
  updateAddressValidator,
  deleteAddressValidator,
} from '../validators/address.validator';

const router = Router();

/**
 * @route   POST /api/delivery-addresses
 * @desc    Create a new delivery address
 * @access  CONSUMER
 */
router.post(
  '/',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(createAddressValidator),
  createAddress
);

/**
 * @route   GET /api/delivery-addresses
 * @desc    List all delivery addresses
 * @access  CONSUMER
 */
router.get(
  '/',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(listAddressesValidator),
  listAddresses
);

/**
 * @route   GET /api/delivery-addresses/:id
 * @desc    Get delivery address by ID
 * @access  CONSUMER
 */
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(getAddressValidator),
  getAddress
);

/**
 * @route   PUT /api/delivery-addresses/:id
 * @desc    Update a delivery address
 * @access  CONSUMER
 */
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(updateAddressValidator),
  updateAddress
);

/**
 * @route   DELETE /api/delivery-addresses/:id
 * @desc    Delete a delivery address
 * @access  CONSUMER
 */
router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('CONSUMER'),
  validate(deleteAddressValidator),
  deleteAddress
);

export default router;
