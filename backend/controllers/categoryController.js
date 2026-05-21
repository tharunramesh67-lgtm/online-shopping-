import supabase from '../config/supabase.js';

// @desc    Fetch all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*');

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(categories);
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  const { name } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  const { data: categoryExists } = await supabase
    .from('categories')
    .select('name')
    .eq('name', name)
    .single();

  if (categoryExists) {
    res.status(400).json({ message: 'Category already exists' });
    return;
  }

  const { data: category, error } = await supabase
    .from('categories')
    .insert([{ name, slug }])
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.status(201).json(category);
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json({ message: 'Category removed' });
};

export { getCategories, createCategory, deleteCategory };
