import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  TextField,
  Alert,
  Breadcrumbs,
  Link as MuiLink,
  IconButton,
  Skeleton,
  AppBar,
  Toolbar,
  Badge,
} from '@mui/material';
import {
  ShoppingCart,
  Add,
  Remove,
  ArrowBack,
  CheckCircle,
  Person,
} from '@mui/icons-material';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getProductById } from '../services/shopApi';
import ProductSpecifications from '../components/shop/ProductSpecifications';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, itemCount, loading: cartLoading } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        console.error('Failed to fetch product:', err);
        setError(err.userMessage || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= (product?.quantity || 99)) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    const result = await addToCart(product.id, quantity);
    if (result.success) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 3000);
    }
  };

  const defaultImage = 'https://via.placeholder.com/600x400?text=No+Image';

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
        <AppBar position="sticky" color="default" elevation={1}>
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1, color: 'primary.main', fontWeight: 700 }}>
              Inventory Shop
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Skeleton variant="rectangular" height={400} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Skeleton variant="text" height={60} />
              <Skeleton variant="text" height={30} width="60%" />
              <Skeleton variant="text" height={100} />
              <Skeleton variant="rectangular" height={50} sx={{ mt: 2 }} />
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
        <AppBar position="sticky" color="default" elevation={1}>
          <Toolbar>
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{ flexGrow: 1, textDecoration: 'none', color: 'primary.main', fontWeight: 700 }}
            >
              Inventory Shop
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}>
            Back to Shop
          </Button>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{ flexGrow: 1, textDecoration: 'none', color: 'primary.main', fontWeight: 700 }}
          >
            Inventory Shop
          </Typography>
          <IconButton color="inherit" component={Link} to="/cart" sx={{ mr: 1 }}>
            <Badge badgeContent={itemCount} color="primary">
              <ShoppingCart />
            </Badge>
          </IconButton>
          {isAuthenticated ? (
            <IconButton color="inherit" component={Link} to="/orders">
              <Person />
            </IconButton>
          ) : (
            <Button component={Link} to="/login" variant="outlined" size="small">
              Login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 3 }}>
          <MuiLink component={Link} to="/" underline="hover" color="inherit">
            Shop
          </MuiLink>
          {product?.category && (
            <MuiLink
              component={Link}
              to={`/?category=${encodeURIComponent(product.category)}`}
              underline="hover"
              color="inherit"
            >
              {product.category}
            </MuiLink>
          )}
          <Typography color="text.primary">{product?.name}</Typography>
        </Breadcrumbs>

        <Grid container spacing={4}>
          {/* Product Image */}
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ overflow: 'hidden', borderRadius: 2 }}>
              {!imageLoaded && <Skeleton variant="rectangular" height={400} />}
              <Box
                component="img"
                src={product?.imageUrl || defaultImage}
                alt={product?.name}
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  e.target.src = defaultImage;
                  setImageLoaded(true);
                }}
                sx={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: 500,
                  objectFit: 'cover',
                  display: imageLoaded ? 'block' : 'none',
                }}
              />
            </Paper>
          </Grid>

          {/* Product Info */}
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              {product?.category && (
                <Chip label={product.category} size="small" color="primary" variant="outlined" />
              )}
              <Chip
                label={product?.inStock ? 'In Stock' : 'Out of Stock'}
                size="small"
                color={product?.inStock ? 'success' : 'error'}
              />
              {product?.quantity > 0 && product?.quantity <= 10 && (
                <Chip label={`Only ${product.quantity} left`} size="small" color="warning" />
              )}
            </Box>

            <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
              {product?.name}
            </Typography>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              SKU: {product?.sku}
            </Typography>

            <Typography variant="h4" color="primary" fontWeight={700} sx={{ my: 2 }}>
              ${product?.price?.toFixed(2)}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {product?.description}
            </Typography>

            <Divider sx={{ my: 3 }} />

            {/* Quantity Selector */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant="subtitle1">Quantity:</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  size="small"
                >
                  <Remove />
                </IconButton>
                <TextField
                  value={quantity}
                  size="small"
                  inputProps={{
                    readOnly: true,
                    style: { textAlign: 'center', width: 40 },
                  }}
                />
                <IconButton
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= (product?.quantity || 99)}
                  size="small"
                >
                  <Add />
                </IconButton>
              </Box>
            </Box>

            {/* Add to Cart */}
            {addedToCart && (
              <Alert severity="success" icon={<CheckCircle />} sx={{ mb: 2 }}>
                Added to cart successfully!
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<ShoppingCart />}
                onClick={handleAddToCart}
                disabled={!product?.inStock || cartLoading}
                sx={{ flexGrow: { xs: 1, sm: 0 } }}
              >
                {cartLoading ? 'Adding...' : 'Add to Cart'}
              </Button>
              <Button
                variant="outlined"
                size="large"
                component={Link}
                to="/cart"
                sx={{ flexGrow: { xs: 1, sm: 0 } }}
              >
                View Cart
              </Button>
            </Box>

            {product?.supplier && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
                Supplier: {product.supplier}
              </Typography>
            )}
          </Grid>
        </Grid>

        {/* Specifications */}
        {product?.specifications && product.specifications.length > 0 && (
          <Box sx={{ mt: 6 }}>
            <Typography variant="h5" gutterBottom fontWeight={600}>
              Specifications
            </Typography>
            <ProductSpecifications specifications={product.specifications} />
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ProductDetailPage;
