import supabase from '../config/supabase.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const { cartItems, shippingAddress, total } = req.body;

  if (cartItems && cartItems.length === 0) {
    res.status(400).json({ message: 'No order items' });
    return;
  }

  const orderItems = [];
  for (const item of cartItems) {
    const { data: product } = await supabase
      .from('products')
      .select('*')
      .eq('id', item.productId)
      .single();

    if (!product) {
      res.status(404).json({ message: `Product ${item.productId} not found` });
      return;
    }

    orderItems.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity: item.quantity,
      image: product.images[0],
      vendorId: product.vendor_id,
    });

    // Reduce stock
    const newStock = Math.max(0, product.stock - item.quantity);
    await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', product.id);
  }

  const { data: order, error } = await supabase
    .from('orders')
    .insert([
      {
        customer_id: req.user.id,
        customer_name: req.user.name,
        items: orderItems,
        total,
        shipping_address: shippingAddress,
        status: 'pending',
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.status(201).json(order);
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error || !order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Check if user is customer, vendor of an item, or admin
  const isCustomer = order.customer_id === req.user.id;
  const isVendor = order.items.some(item => item.vendorId === req.user.id);
  const isAdmin = req.user.role === 'admin';

  if (isCustomer || isVendor || isAdmin) {
    res.json(order);
  } else {
    res.status(401).json({ message: 'Not authorized' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .eq('customer_id', req.user.id);

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(orders);
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*');

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(orders);
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Vendor
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Check if vendor owns at least one item in the order
  const isVendor = order.items.some(item => item.vendorId === req.user.id);
  const isAdmin = req.user.role === 'admin';

  if (!isVendor && !isAdmin) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  const { data: updatedOrder, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(updatedOrder);
};

export { createOrder, getOrderById, getMyOrders, getOrders, updateOrderStatus };
