import { PrismaClient } from "@prisma/client";

import { existsSync, renameSync, unlinkSync } from "fs";

export const addGig = async (req, res, next) => {
  try {
    if (req.files) {
      const fileKeys = Object.keys(req.files);
      const fileNames = [];
      fileKeys.forEach((file) => {
        const date = Date.now();
        renameSync(
          req.files[file].path,
          "uploads/" + date + req.files[file].originalname
        );
        fileNames.push(date + req.files[file].originalname);
      });
      if (req.query) {
        const {
          title,
          description,
          category,
          features,
          price,
          revisions,
          time,
          shortDesc,
        } = req.query;
        const prisma = new PrismaClient();

        const freelancerProfile = await prisma.freelancerProfile.findUnique({
          where: { userId: req.userId },
        });

        if (!freelancerProfile || freelancerProfile.verificationStatus !== "VERIFIED") {
          return res.status(403).json({ error: "Only verified freelancers can create gigs. Please complete your profile and verify your identity first." });
        }

        await prisma.gigs.create({
          data: {
            title,
            description,
            deliveryTime: parseInt(time),
            category,
            features,
            price: parseInt(price),
            shortDesc,
            revisions: parseInt(revisions),
            createdBy: { connect: { id: req.userId } },
            images: fileNames,
          },
        });

        return res.status(201).send("Successfully created the gig.");
      }
    }
    return res.status(400).send("All properties should be required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getUserAuthGigs = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        include: { gigs: true },
      });
      return res.status(200).json({ gigs: user?.gigs ?? [] });
    }
    return res.status(400).send("UserId should be required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getGigData = async (req, res, next) => {
  try {
    if (req.params.gigId) {
      const prisma = new PrismaClient();
      const gig = await prisma.gigs.findUnique({
        where: { id: parseInt(req.params.gigId) },
        include: {
          reviews: {
            include: {
              reviewer: true,
            },
          },
          createdBy: true,
        },
      });

      const userWithGigs = await prisma.user.findUnique({
        where: { id: gig?.createdBy.id },
        include: {
          gigs: {
            include: { reviews: true },
          },
        },
      });

      const totalReviews = userWithGigs.gigs.reduce(
        (acc, gig) => acc + gig.reviews.length,
        0
      );

      const averageRating = (
        userWithGigs.gigs.reduce(
          (acc, gig) =>
            acc + gig.reviews.reduce((sum, review) => sum + review.rating, 0),
          0
        ) / totalReviews
      ).toFixed(1);

      return res
        .status(200)
        .json({ gig: { ...gig, totalReviews, averageRating } });
    }
    return res.status(400).send("GigId should be required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const editGig = async (req, res, next) => {
  try {
    if (req.files) {
      const fileKeys = Object.keys(req.files);
      const fileNames = [];
      fileKeys.forEach((file) => {
        const date = Date.now();
        renameSync(
          req.files[file].path,
          "uploads/" + date + req.files[file].originalname
        );
        fileNames.push(date + req.files[file].originalname);
      });
      if (req.query) {
        const {
          title,
          description,
          category,
          features,
          price,
          revisions,
          time,
          shortDesc,
        } = req.query;
        const prisma = new PrismaClient();
        const oldData = await prisma.gigs.findUnique({
          where: { id: parseInt(req.params.gigId) },
        });
        await prisma.gigs.update({
          where: { id: parseInt(req.params.gigId) },
          data: {
            title,
            description,
            deliveryTime: parseInt(time),
            category,
            features,
            price: parseInt(price),
            shortDesc,
            revisions: parseInt(revisions),
            createdBy: { connect: { id: parseInt(req.userId) } },
            images: fileNames,
          },
        });
        oldData?.images.forEach((image) => {
          if (existsSync(`uploads/${image}`)) unlinkSync(`uploads/${image}`);
        });

        return res.status(201).send("Successfully Eited the gig.");
      }
    }
    return res.status(400).send("All properties should be required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const searchGigs = async (req, res, next) => {
  try {
    const prisma = new PrismaClient();
    const { searchTerm, category, minPrice, maxPrice, deliveryTime, sortBy } = req.query;

    console.log("Search gigs params:", { searchTerm, category, minPrice, maxPrice, deliveryTime, sortBy });

    // Allow fetching all gigs if no filters provided
    const query = createSearchQuery(searchTerm, category, minPrice, maxPrice, deliveryTime, sortBy);
    const gigs = await prisma.gigs.findMany(query);

    console.log("Found gigs:", gigs.length);
    return res.status(200).json({ gigs });
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

const createSearchQuery = (searchTerm, category, minPrice, maxPrice, deliveryTime, sortBy) => {
  const query = {
    where: {},
    include: {
      reviews: {
        include: {
          reviewer: true,
        },
      },
      createdBy: true,
    },
  };

  const conditions = [];

  // Optimized Search: searches title, description, shortDesc, category for all query terms
  if (searchTerm && searchTerm.trim() && searchTerm !== "undefined") {
    const cleanSearch = searchTerm.trim();
    const words = cleanSearch.split(/\s+/).filter(Boolean);

    const phraseMatch = {
      OR: [
        { title: { contains: cleanSearch, mode: "insensitive" } },
        { description: { contains: cleanSearch, mode: "insensitive" } },
        { shortDesc: { contains: cleanSearch, mode: "insensitive" } },
        { category: { contains: cleanSearch, mode: "insensitive" } },
      ],
    };

    if (words.length > 1) {
      const wordConditions = words.map((word) => ({
        OR: [
          { title: { contains: word, mode: "insensitive" } },
          { description: { contains: word, mode: "insensitive" } },
          { shortDesc: { contains: word, mode: "insensitive" } },
          { category: { contains: word, mode: "insensitive" } },
        ],
      }));

      // Match the full phrase OR match all individual words
      conditions.push({
        OR: [
          phraseMatch,
          { AND: wordConditions },
        ],
      });
    } else {
      conditions.push(phraseMatch);
    }
  }

  // Category Filter
  if (category && category.trim() && category !== "undefined" && category !== "all" && category !== "") {
    conditions.push({
      category: { contains: category, mode: "insensitive" },
    });
  }

  // Price Budget Filters
  if (minPrice !== undefined && minPrice !== null && minPrice !== "" && minPrice !== "undefined") {
    const min = parseInt(minPrice);
    if (!isNaN(min)) {
      conditions.push({
        price: { gte: min },
      });
    }
  }

  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== "" && maxPrice !== "undefined") {
    const max = parseInt(maxPrice);
    if (!isNaN(max)) {
      conditions.push({
        price: { lte: max },
      });
    }
  }

  // Delivery Time Filter
  if (deliveryTime !== undefined && deliveryTime !== null && deliveryTime !== "" && deliveryTime !== "undefined") {
    const maxDays = parseInt(deliveryTime);
    if (!isNaN(maxDays)) {
      conditions.push({
        deliveryTime: { lte: maxDays },
      });
    }
  }

  if (conditions.length > 0) {
    query.where.AND = conditions;
  }

  // Database Level Sorting
  if (sortBy && sortBy !== "undefined") {
    if (sortBy === "price-asc") {
      query.orderBy = { price: "asc" };
    } else if (sortBy === "price-desc") {
      query.orderBy = { price: "desc" };
    } else if (sortBy === "newest") {
      query.orderBy = { createdAt: "desc" };
    }
  }

  return query;
};

const checkOrder = async (userId, gigId) => {
  try {
    const prisma = new PrismaClient();
    const hasUserOrderedGig = await prisma.orders.findFirst({
      where: {
        buyerId: parseInt(userId),
        gigId: parseInt(gigId),
        isCompleted: true,
      },
    });
    return hasUserOrderedGig;
  } catch (err) {
    console.log(err);
  }
};

export const checkGigOrder = async (req, res, next) => {
  try {
    if (req.userId && req.params.gigId) {
      const hasUserOrderedGig = await checkOrder(req.userId, req.params.gigId);
      return res
        .status(200)
        .json({ hasUserOrderedGig: hasUserOrderedGig ? true : false });
    }
    return res.status(400).send("userId and gigId is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const addReview = async (req, res, next) => {
  try {
    if (req.userId && req.params.gigId) {
      if (await checkOrder(req.userId, req.params.gigId)) {
        if (req.body.reviewText && req.body.rating) {
          const prisma = new PrismaClient();
          const newReview = await prisma.reviews.create({
            data: {
              rating: req.body.rating,
              reviewText: req.body.reviewText,
              reviewer: { connect: { id: parseInt(req?.userId) } },
              gig: { connect: { id: parseInt(req.params.gigId) } },
            },
            include: {
              reviewer: true,
            },
          });
          return res.status(201).json({ newReview });
        }
        return res.status(400).send("ReviewText and Rating are required.");
      }
      return res
        .status(400)
        .send("You need to purchase the gig in order to add review.");
    }
    return res.status(400).send("userId and gigId is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const toggleFavorite = async (req, res, next) => {
  try {
    if (req.userId && req.params.gigId) {
      const prisma = new PrismaClient();
      const userId = parseInt(req.userId);
      const gigId = parseInt(req.params.gigId);

      if (isNaN(userId) || isNaN(gigId)) {
        return res.status(400).send("Invalid userId or gigId.");
      }

      // Check if gig exists
      const gig = await prisma.gigs.findUnique({
        where: { id: gigId },
      });
      if (!gig) {
        return res.status(404).send("Gig not found.");
      }

      // Check if already favorited
      const existingFavorite = await prisma.favorite.findUnique({
        where: {
          userId_gigId: {
            userId,
            gigId,
          },
        },
      });

      if (existingFavorite) {
        // Remove it
        await prisma.favorite.delete({
          where: {
            userId_gigId: {
              userId,
              gigId,
            },
          },
        });
        return res.status(200).json({ favorited: false, message: "Removed from favorites." });
      } else {
        // Add it
        await prisma.favorite.create({
          data: {
            userId,
            gigId,
          },
        });
        return res.status(200).json({ favorited: true, message: "Added to favorites." });
      }
    }
    return res.status(400).send("userId and gigId are required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getFavorites = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const userId = parseInt(req.userId);

      if (isNaN(userId)) {
        return res.status(400).send("Invalid userId.");
      }

      const favorites = await prisma.favorite.findMany({
        where: { userId },
        include: {
          gig: {
            include: {
              reviews: {
                include: {
                  reviewer: true,
                },
              },
              createdBy: true,
            },
          },
        },
      });

      const gigs = favorites.map((fav) => fav.gig);
      return res.status(200).json({ gigs });
    }
    return res.status(400).send("userId is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};

export const getFavoriteIds = async (req, res, next) => {
  try {
    if (req.userId) {
      const prisma = new PrismaClient();
      const userId = parseInt(req.userId);

      if (isNaN(userId)) {
        return res.status(400).send("Invalid userId.");
      }

      const favorites = await prisma.favorite.findMany({
        where: { userId },
        select: { gigId: true },
      });

      const favoriteIds = favorites.map((fav) => fav.gigId);
      return res.status(200).json({ favoriteIds });
    }
    return res.status(400).send("userId is required.");
  } catch (err) {
    console.log(err);
    return res.status(500).send("Internal Server Error");
  }
};
