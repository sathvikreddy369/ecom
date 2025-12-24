const { prisma } = require('../config/db');

// 1. Create Product (Vendor Only)
// src/controllers/productController.js (Partial Update)

exports.createProduct = async (req, res) => {
  try {
    const { name, description, category, variants } = req.body;
    
    // 1. Get Image URLs from Cloudinary (Multer handles the upload automatically)
    // req.files contains the uploaded file info
    const imageUrls = req.files.map(file => file.path); 

    if (imageUrls.length === 0) {
      return res.status(400).json({ message: "At least one image is required" });
    }

    // 2. Parse JSON fields (Multer sends body fields as strings)
    const variantsParsed = JSON.parse(variants); 

    // 3. Verify Vendor
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
    if (!vendor || !vendor.isApproved) {
      return res.status(403).json({ message: "Vendor not approved" });
    }

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: { en: name }, 
        description,
        category,
        images: imageUrls, // Store Cloudinary URLs
        variants: { create: variantsParsed }
      },
      include: { variants: true }
    });

    res.status(201).json(product);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating product" });
  }
};

// 2. Get All Products (Public)
exports.getProducts = async (req, res) => {
  const { category, search } = req.query;
  try {
    const where = { isDeleted: false };
    if (category && category !== "All") where.category = category;

    const products = await prisma.product.findMany({
      where,
      include: { 
        variants: true, 
        vendor: { select: { storeName: true } } 
      }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching products" });
  }
};

// 3. Get Product Details (Public)
exports.getProductById = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { 
        variants: true, 
        reviews: true, 
        vendor: { select: { storeName: true, isApproved: true } } 
      }
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Error fetching product" });
  }
};