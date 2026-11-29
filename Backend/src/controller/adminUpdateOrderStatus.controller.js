const orderModel = require("../models/orders.model");

const adminUpdateOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const status = req.body.status;

    // Allowed status values
    const allowedStatus = ["Confirmed", "Shipped", "Delivered"];

    // Validate the provided status
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status option" });
    }

    // Define allowed transitions
    const allowedTransitions = {
      Pending: ["Confirmed"],
      Confirmed: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: [],
    };

    // Read the raw document (lean) so old orders that have no
    // paymentStatus / paymentMethod field are not given defaults
    const order = await orderModel.findById(orderId).lean();

    // Check whether the order exists
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const isCOD = order.paymentMethod === "COD";

    // Razorpay orders that were never paid (or failed) can't be processed
    if (!isCOD && ["Unpaid", "Failed"].includes(order.paymentStatus)) {
      return res.status(400).json({
        error: `Cannot change status: payment is ${order.paymentStatus}`,
      });
    }

    // Check whether the transition is allowed
    if (!allowedTransitions[order.status].includes(status)) {
      return res.status(400).json({
        error: `Cannot change status from ${order.status} to ${status}`,
      });
    }

    const update = { status };

    // COD: cash is collected on delivery, so mark it Paid now
    if (isCOD && status === "Delivered") {
      update.paymentStatus = "Paid";
    }

    // The status filter stops two admins from updating the same order at once
    const updated = await orderModel.findOneAndUpdate(
      { _id: orderId, status: order.status },
      update,
      { new: true },
    );

    if (!updated) {
      return res.status(409).json({
        error: "Order was changed by someone else. Please refresh.",
      });
    }

    return res.status(200).json({
      message: "Order status updated successfully",
      order: updated,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      error: "Error occurred in adminUpdateOrderStatus controller",
    });
  }
};

module.exports = adminUpdateOrderStatus;