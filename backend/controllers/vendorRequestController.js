import supabase from '../config/supabase.js';

// @desc    Submit a vendor request
// @route   POST /api/vendor-requests
// @access  Private
const submitVendorRequest = async (req, res) => {
  const { storeName, description, companyName, registrationNumber, companyAddress, contactNumber } = req.body;

  const { data: existingRequest } = await supabase
    .from('vendor_requests')
    .select('status')
    .eq('user_id', req.user.id)
    .eq('status', 'pending')
    .single();

  if (existingRequest) {
    res.status(400).json({ message: 'You already have a pending request' });
    return;
  }

  const { data: vendorRequest, error } = await supabase
    .from('vendor_requests')
    .insert([
      {
        user_id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        store_name: storeName,
        description,
        company_name: companyName,
        registration_number: registrationNumber,
        company_address: companyAddress,
        contact_number: contactNumber,
        status: 'pending',
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  // Update user status
  await supabase
    .from('users')
    .update({ status: 'pending_approval' })
    .eq('id', req.user.id);

  res.status(201).json(vendorRequest);
};

// @desc    Get all vendor requests
// @route   GET /api/vendor-requests
// @access  Private/Admin
const getVendorRequests = async (req, res) => {
  const { data: requests, error } = await supabase
    .from('vendor_requests')
    .select('*');

  if (error) {
    return res.status(400).json({ message: error.message });
  }

  res.json(requests);
};

// @desc    Approve a vendor request
// @route   PUT /api/vendor-requests/:id/approve
// @access  Private/Admin
const approveVendorRequest = async (req, res) => {
  const { data: request } = await supabase
    .from('vendor_requests')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (!request) {
    return res.status(404).json({ message: 'Request not found' });
  }

  await supabase
    .from('vendor_requests')
    .update({ status: 'approved' })
    .eq('id', req.params.id);

  // Update user role and status
  await supabase
    .from('users')
    .update({
      role: 'vendor',
      status: 'active',
      vendor_details: {
        storeName: request.store_name,
        description: request.description,
        companyName: request.company_name,
        registrationNumber: request.registration_number,
        companyAddress: request.company_address,
        contactNumber: request.contact_number,
        followedCount: 0,
      },
    })
    .eq('id', request.user_id);

  res.json({ message: 'Vendor request approved' });
};

// @desc    Reject a vendor request
// @route   PUT /api/vendor-requests/:id/reject
// @access  Private/Admin
const rejectVendorRequest = async (req, res) => {
  const { data: request } = await supabase
    .from('vendor_requests')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (!request) {
    return res.status(404).json({ message: 'Request not found' });
  }

  await supabase
    .from('vendor_requests')
    .update({ status: 'rejected' })
    .eq('id', req.params.id);

  // Update user status
  await supabase
    .from('users')
    .update({ status: 'rejected' })
    .eq('id', request.user_id);

  res.json({ message: 'Vendor request rejected' });
};

export { submitVendorRequest, getVendorRequests, approveVendorRequest, rejectVendorRequest };
