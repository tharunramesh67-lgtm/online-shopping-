import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { mockDb } from '../utils/mockDb';

// Get user from localStorage
const storedUser = localStorage.getItem('userInfo');
let parsedUser = null;
try {
  parsedUser = storedUser ? JSON.parse(storedUser) : null;
} catch (e) {
  parsedUser = null;
}

// If no active session, seed the initial customer as default for easy shopping
if (!parsedUser) {
  const users = mockDb.getUsers();
  parsedUser = users.find(u => u.role === 'customer') || null;
  if (parsedUser) {
    localStorage.setItem('userInfo', JSON.stringify(parsedUser));
  }
}

const initialState = {
  userInfo: parsedUser,
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

// Login user simulator
export const login = createAsyncThunk('auth/login', async (credentials, thunkAPI) => {
  try {
    // Artificial latency for premium feel
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const user = mockDb.getUserByIdentifier(credentials.identifier || credentials.email);
    if (!user) {
      throw new Error('Account not found. Please register first.');
    }
    
    if (user.password && credentials.password && user.password !== credentials.password) {
      throw new Error('Invalid credentials');
    }
    
    localStorage.setItem('userInfo', JSON.stringify(user));
    return user;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Login failed');
  }
});

// Logout user simulator
export const logout = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('userInfo');
  return null;
});

// Update Profile simulator
export const updateProfile = createAsyncThunk('auth/updateProfile', async (updatedFields, thunkAPI) => {
  try {
    const { auth } = thunkAPI.getState();
    if (!auth.userInfo) throw new Error('Not logged in');
    
    const updated = mockDb.updateUser(auth.userInfo.id, updatedFields);
    localStorage.setItem('userInfo', JSON.stringify(updated));
    return updated;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Profile update failed');
  }
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = '';
    },
    switchRole: (state, action) => {
      const targetRole = action.payload; // 'admin' | 'vendor' | 'customer'
      const users = mockDb.getUsers();
      const matchedUser = users.find(u => u.role === targetRole);
      if (matchedUser) {
        state.userInfo = matchedUser;
        localStorage.setItem('userInfo', JSON.stringify(matchedUser));
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.userInfo = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
        state.userInfo = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.userInfo = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.userInfo = action.payload;
      });
  },
});

export const { reset, switchRole } = authSlice.actions;
export default authSlice.reducer;

