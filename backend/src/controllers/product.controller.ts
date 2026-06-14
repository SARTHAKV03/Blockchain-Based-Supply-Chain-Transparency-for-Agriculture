import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import * as productService from '../services/product.service';
import logger from '../utils/logger';

// Create product from harvest
export const createFromHarvest = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const product = await productService.createProductFromHarvest(producerId, req.body);

    return res.status(201).json({
      success: true,
      message: 'Product created from harvest successfully',
      data: product,
    });
  } catch (error: any) {
    logger.error(`Error creating product from harvest: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to create product from harvest',
    });
  }
};

// Create product directly
export const createProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const product = await productService.createProduct(producerId, req.body);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error: any) {
    logger.error(`Error creating product: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to create product',
    });
  }
};

// List products
export const listProducts = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const filters = {
      category: req.query.category as string,
      status: req.query.status as string,
      minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      qualityGrade: req.query.qualityGrade as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
    };

    const result = await productService.listProducts(producerId, filters);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    logger.error(`Error listing products: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to list products',
    });
  }
};

// Get single product
export const getProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const productId = req.params.id;

    const product = await productService.getProduct(producerId, productId);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    logger.error(`Error getting product: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to get product',
    });
  }
};

// Update product
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const productId = req.params.id;

    const product = await productService.updateProduct(producerId, productId, req.body);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error: any) {
    logger.error(`Error updating product: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to update product',
    });
  }
};

// Delete product
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const producerId = req.user!.userId;
    const productId = req.params.id;

    const result = await productService.deleteProduct(producerId, productId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    logger.error(`Error deleting product: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to delete product',
    });
  }
};

// Get product for public view (traceability - no auth required)
export const getProductPublic = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const productId = req.params.id;

    // Get product without owner check (public access)
    const product = await productService.getProductPublic(productId);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    logger.error(`Error getting public product: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to get product',
    });
  }
};

