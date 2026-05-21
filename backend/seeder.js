import supabase from './config/supabase.js';
import bcrypt from 'bcryptjs';

const users = [
  {
    name: 'Alice Customer',
    email: 'customer@demo.com',
    password: 'password123',
    role: 'customer',
    profile_image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'active',
  },
  {
    name: 'Bob Vendor',
    email: 'vendor@demo.com',
    password: 'password123',
    role: 'vendor',
    profile_image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    status: 'active',
    vendor_details: {
      storeName: 'Bob Tech Hub',
      description: 'Your premier source for high-quality electronics, smartphones, and audio gears.',
      banner: 'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?auto=format&fit=crop&q=80&w=800',
      followedCount: 128
    }
  },
  {
    name: 'Charlie Admin',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin',
    profile_image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    status: 'active'
  }
];

const categories = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Home & Living', slug: 'home-living' },
  { name: 'Fitness', slug: 'fitness' },
  { name: 'Books', slug: 'books' }
];

const importData = async () => {
  try {
    // Delete existing data
    await supabase.from('users').delete().neq('email', '');
    await supabase.from('products').delete().neq('title', '');
    await supabase.from('categories').delete().neq('name', '');
    await supabase.from('vendor_requests').delete().neq('email', '');
    await supabase.from('orders').delete().neq('id', '');

    // Hash passwords
    const hashedUsers = await Promise.all(users.map(async (u) => {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(u.password, salt);
      return { ...u, password: hashedPassword };
    }));

    const { data: createdUsers, error: userError } = await supabase
      .from('users')
      .insert(hashedUsers)
      .select();

    if (userError) throw userError;

    const vendor = createdUsers.find(u => u.role === 'vendor');
    const vendorId = vendor.id;

    await supabase.from('categories').insert(categories);

    const products = [
      {
        title: 'iPhone 15 Pro Max',
        description: 'Experience titanium strength, the groundbreaking A17 Pro chip, and the most powerful iPhone camera system ever.',
        price: 1199,
        category: 'Electronics',
        brand: 'Apple',
        stock: 12,
        rating: 4.8,
        reviews_count: 142,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=500'],
        vendor_id: vendorId,
        vendor_name: 'Bob Tech Hub',
        featured: true
      },
      {
        title: 'Sony WH-1000XM5 ANC Headphones',
        description: 'Industry-leading noise cancellation headphones with premium sound.',
        price: 398,
        category: 'Electronics',
        brand: 'Sony',
        stock: 4,
        rating: 4.7,
        reviews_count: 89,
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=500'],
        vendor_id: vendorId,
        vendor_name: 'Bob Tech Hub',
        featured: true
      },
      {
        title: 'Nike Air Max Running Shoes',
        description: 'Engineered for lightweight comfort and impact absorption.',
        price: 150,
        category: 'Fashion',
        brand: 'Nike',
        stock: 25,
        rating: 4.5,
        reviews_count: 231,
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=500'],
        vendor_id: vendorId,
        vendor_name: 'Bob Tech Hub',
        featured: true
      }
    ];

    const { error: prodError } = await supabase.from('products').insert(products);
    if (prodError) throw prodError;

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await supabase.from('users').delete().neq('email', '');
    await supabase.from('products').delete().neq('title', '');
    await supabase.from('categories').delete().neq('name', '');
    await supabase.from('vendor_requests').delete().neq('email', '');
    await supabase.from('orders').delete().neq('id', '');

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
