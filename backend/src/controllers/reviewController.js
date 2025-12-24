const { prisma } = require('../config/db');

// POST /api/reviews/:productId
exports.addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.productId;
  const userId = req.user.id;

  try {
    // 1. Check if User actually bought the product
    // We look for a SubOrder Item that contains a Variant of this Product
    const hasPurchased = await prisma.subOrder.findFirst({
      where: {
        parentOrder: { userId: userId }, // FIXED: Use 'parentOrder' instead of 'order'
        items: {
          some: {
            variant: { productId: productId } // Item matches product
          }
        }
      }
    });

    // NOTE: In strict production, you can also add a check for status === 'DELIVERED'
    if (!hasPurchased) {
      return res.status(403).json({ message: "You can only review products you have purchased." });
    }

    // 2. Check if already reviewed
    const existingReview = await prisma.review.findFirst({
      where: { userId, productId }
    });

    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this product." });
    }

    // 3. Create Review
    const review = await prisma.review.create({
      data: {
        userId,
        productId,
        rating: parseInt(rating),
        comment
      }
    });

    res.status(201).json(review);

  } catch (error) {
    console.error("Add Review Error:", error);
    res.status(500).json({ message: "Error adding review" });
  }
};

// GET /api/reviews/:productId
exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: req.params.productId },
      include: { user: { select: { name: true } } }, // Get reviewer name
      orderBy: { createdAt: 'desc' }
    });
    res.json(reviews);
  } catch (error) {
    console.error("Get Reviews Error:", error);
    res.status(500).json({ message: "Error fetching reviews" });
  }
};