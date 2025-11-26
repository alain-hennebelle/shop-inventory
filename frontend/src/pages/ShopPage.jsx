import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  ShoppingCart,
  Person,
  Logout,
  Login as LoginIcon,
  AdminPanelSettings,
} from '@mui/icons-material';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/shop/ProductGrid';
import ProductFilters from '../components/shop/ProductFilters';
import { getProducts, getProductsByCategory, searchProducts, getCategories } from '../services/shopApi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();

  const { itemCount } = useCart();
  const { isAuthenticated, user, logout, hasAnyRole } = useAuth();
  const navigate = useNavigate();

  const [anchorEl, setAnchorEl] = useState(null);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'name-asc';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sortField, sortDir] = sortBy.split('-');
      const params = { page, sortBy: sortField, sortDir };

      let data;
      if (searchQuery) {
        data = await searchProducts(searchQuery, params);
      } else if (selectedCategory) {
        data = await getProductsByCategory(selectedCategory, params);
      } else {
        data = await getProducts(params);
      }

      setProducts(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError(err.userMessage || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, selectedCategory, searchQuery, sortBy]);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const updateSearchParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams);
    setPage(0);
  };

  const handleCategoryChange = (category) => {
    updateSearchParams({ category, q: '' });
  };

  const handleSearchChange = (query) => {
    updateSearchParams({ q: query, category: '' });
  };

  const handleSortChange = (sort) => {
    updateSearchParams({ sort });
  };

  const handleClearFilters = () => {
    setSearchParams({});
    setPage(0);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    logout();
  };

  const isAdmin = hasAnyRole(['ROLE_ADMIN', 'ROLE_MANAGER']);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Shop Header */}
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'primary.main',
              fontWeight: 700,
            }}
          >
            Inventory Shop
          </Typography>

          {/* Cart Icon */}
          <IconButton
            color="inherit"
            component={Link}
            to="/cart"
            sx={{ mr: 1 }}
          >
            <Badge badgeContent={itemCount} color="primary">
              <ShoppingCart />
            </Badge>
          </IconButton>

          {/* User Menu */}
          {isAuthenticated ? (
            <>
              <IconButton color="inherit" onClick={handleProfileMenuOpen}>
                <Person />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleProfileMenuClose}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="subtitle2" fontWeight={600}>
                    {user?.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user?.email}
                  </Typography>
                </Box>
                {isAdmin && (
                  <MenuItem component={Link} to="/admin" onClick={handleProfileMenuClose}>
                    <ListItemIcon>
                      <AdminPanelSettings fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Admin Dashboard</ListItemText>
                  </MenuItem>
                )}
                <MenuItem component={Link} to="/orders" onClick={handleProfileMenuClose}>
                  <ListItemIcon>
                    <ShoppingCart fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>My Orders</ListItemText>
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Logout</ListItemText>
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              component={Link}
              to="/login"
              startIcon={<LoginIcon />}
              variant="outlined"
              size="small"
            >
              Login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
            Shop Our Products
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Discover our wide selection of quality products
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <ProductFilters
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          onClearFilters={handleClearFilters}
        />

        <ProductGrid
          products={products}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          emptyMessage={
            searchQuery
              ? `No products found for "${searchQuery}"`
              : selectedCategory
              ? `No products in ${selectedCategory}`
              : 'No products available'
          }
        />
      </Container>
    </Box>
  );
};

export default ShopPage;
