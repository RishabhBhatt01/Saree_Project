const orderModel = require("../models/orders.model");
const userModel = require("../models/user.model");
const sareeModel = require("../models/saree.model");

// Orders to LIST and COUNT: paid orders plus every COD order
// (old orders have no field and still count)
const countable = {
  $or: [
    { paymentStatus: { $nin: ["Unpaid", "Failed"] } },
    { paymentMethod: "COD" },
  ],
};

// Orders that count as REVENUE: paid only. A COD order becomes Paid
// when the admin marks it Delivered.
const paidOnly = { paymentStatus: { $nin: ["Unpaid", "Failed"] } };

// Hide deleted sarees (old sarees without the field still count)
const activeSaree = { isActive: { $ne: false } };

const adminDashboardController = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    // Monthly sales
    const startOfMonth = new Date();
    startOfMonth.setHours(0, 0, 0, 0);
    startOfMonth.setDate(1);

    const startOfNextMonth = new Date(startOfMonth);
    startOfNextMonth.setMonth(startOfNextMonth.getMonth() + 1);

    const [
      totalUsers,
      totalOrders,
      recentOrders,
      lowStockSarees,
      outOfStockSarees,
      dailyOrder,
      monthlyOrder,
    ] = await Promise.all([
      userModel.countDocuments(),
      orderModel.countDocuments(countable),
      orderModel.find(countable).sort({ createdAt: -1 }).limit(5),
      sareeModel.find({ ...activeSaree, stock: { $lte: 100, $gt: 0 } }),
      sareeModel.find({ ...activeSaree, stock: { $eq: 0 } }),
      orderModel.aggregate([
        {
          $match: {
            ...paidOnly,
            createdAt: { $gte: startOfToday, $lt: startOfTomorrow },
          },
        },
        { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
      ]),
      orderModel.aggregate([
        {
          $match: {
            ...paidOnly,
            createdAt: { $gte: startOfMonth, $lt: startOfNextMonth },
          },
        },
        { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
      ]),
    ]);
    const orderDaily = dailyOrder[0]?.totalSales || 0;
    const orderMonthly = monthlyOrder[0]?.totalSales || 0;

    res.status(200).json({
      message: "fetched successfully",
      totalUsers,
      totalOrders,
      recentOrders,
      lowStockSarees,
      outOfStockSarees,
      orderDaily,
      orderMonthly,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "error in adminDashboardController " });
  }
};
module.exports = { adminDashboardController };