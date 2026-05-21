import supabase from '../config/supabase.js';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  const { category, brand, search, featured } = req.query;
  
  let query = supabase.from('products').select('*');

  if (category) query = query.eq('category', category);
  if (brand) query = query.eq('brand', brand);
  if (featured) query = query.eq('featured', featured === 'true');
  if (search) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data: products, error } = await query;

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(products);
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error || !product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Vendor
const createProduct = async (req, res) => {
  const { title, description, price, category, brand, stock, images, featured } = req.body;

  const { data: user } = await supabase
    .from('users')
    .select('vendor_details')
    .eq('id', req.user.id)
    .single();

  const vendorName = user?.vendor_details?.storeName || req.user.name;

  const { data: product, error } = await supabase
    .from('products')
    .insert([
      {
        title,
        description,
        price,
        category,
        brand,
        stock,
        images,
        featured,
        vendor_id: req.user.id,
        vendor_name: vendorName,
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.status(201).json(product);
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Vendor
const updateProduct = async (req, res) => {
  const { title, description, price, category, brand, stock, images, featured } = req.body;

  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // Check if vendor owns the product
  if (product.vendor_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(401).json({ message: 'Not authorized to update this product' });
  }

  const updates = {};
  if (title) updates.title = title;
  if (description) updates.description = description;
  if (price) updates.price = price;
  if (category) updates.category = category;
  if (brand) updates.brand = brand;
  if (stock !== undefined) updates.stock = stock;
  if (images) updates.images = images;
  if (featured !== undefined) updates.featured = featured;

  const { data: updatedProduct, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(updatedProduct);
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Vendor
const deleteProduct = async (req, res) => {
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // Check if vendor owns the product
  if (product.vendor_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(401).json({ message: 'Not authorized to delete this product' });
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json({ message: 'Product removed' });
};

export { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
