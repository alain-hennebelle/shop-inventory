import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Paper,
  Alert,
  AppBar,
  Toolbar,
  Divider,
  CircularProgress,
} from '@mui/material';
import { ArrowBack, ArrowForward, ShoppingCart } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import CheckoutSteps from '../components/checkout/CheckoutSteps';
import ShippingAddressForm from '../components/checkout/ShippingAddressForm';
import AddressList from '../components/checkout/AddressList';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getAddresses, addAddress } from '../services/addressApi';
import { checkout } from '../services/orderApi';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, itemCount, subtotal, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [activeStep, setActiveStep] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    phone: '',
    isDefault: false,
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      navigate('/cart');
      return;
    }

    fetchAddresses();
  }, [isAuthenticated, items, navigate]);

  const fetchAddresses = async () => {
    try {
      const data = await getAddresses();
      setAddresses(data);
      const defaultAddress = data.find((a) => a.isDefault);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (data.length > 0) {
        setSelectedAddressId(data[0].id);
      } else {
        setShowNewAddressForm(true);
      }
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    }
  };

  const validateAddress = () => {
    const errors = {};
    if (!newAddress.fullName) errors.fullName = 'Full name is required';
    if (!newAddress.addressLine1) errors.addressLine1 = 'Address is required';
    if (!newAddress.city) errors.city = 'City is required';
    if (!newAddress.state) errors.state = 'State is required';
    if (!newAddress.postalCode) errors.postalCode = 'Postal code is required';
    if (!newAddress.country) errors.country = 'Country is required';
    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = async () => {
    if (activeStep === 0) {
      if (showNewAddressForm) {
        if (!validateAddress()) return;
      } else if (!selectedAddressId) {
        setError('Please select or add a shipping address');
        return;
      }
      setActiveStep(1);
    } else if (activeStep === 1) {
      await handlePlaceOrder();
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);

    try {
      const checkoutData = {
        notes,
      };

      if (showNewAddressForm) {
        checkoutData.newAddress = newAddress;
      } else {
        checkoutData.shippingAddressId = selectedAddressId;
      }

      const order = await checkout(checkoutData);
      await clearCart();
      navigate(`/order-confirmation/${order.orderNumber}`);
    } catch (err) {
      console.error('Checkout failed:', err);
      setError(err.userMessage || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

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
        <Button
          startIcon={<ArrowBack />}
          component={Link}
          to="/cart"
          sx={{ mb: 3 }}
        >
          Back to Cart
        </Button>

        <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
          Checkout
        </Typography>

        <CheckoutSteps activeStep={activeStep} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            {activeStep === 0 && (
              <Paper sx={{ p: 3 }}>
                {!showNewAddressForm && addresses.length > 0 ? (
                  <AddressList
                    addresses={addresses}
                    selectedAddressId={selectedAddressId}
                    onSelectAddress={setSelectedAddressId}
                    onAddNew={() => setShowNewAddressForm(true)}
                  />
                ) : (
                  <Box>
                    {addresses.length > 0 && (
                      <Button
                        onClick={() => setShowNewAddressForm(false)}
                        sx={{ mb: 2 }}
                      >
                        Use Saved Address
                      </Button>
                    )}
                    <ShippingAddressForm
                      address={newAddress}
                      onChange={setNewAddress}
                      errors={addressErrors}
                    />
                  </Box>
                )}
              </Paper>
            )}

            {activeStep === 1 && (
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Review Your Order
                </Typography>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Shipping Address
                  </Typography>
                  {showNewAddressForm ? (
                    <Box>
                      <Typography>{newAddress.fullName}</Typography>
                      <Typography>{newAddress.addressLine1}</Typography>
                      {newAddress.addressLine2 && <Typography>{newAddress.addressLine2}</Typography>}
                      <Typography>
                        {newAddress.city}, {newAddress.state} {newAddress.postalCode}
                      </Typography>
                      <Typography>{newAddress.country}</Typography>
                    </Box>
                  ) : selectedAddress ? (
                    <Box>
                      <Typography>{selectedAddress.fullName}</Typography>
                      <Typography>{selectedAddress.addressLine1}</Typography>
                      {selectedAddress.addressLine2 && <Typography>{selectedAddress.addressLine2}</Typography>}
                      <Typography>
                        {selectedAddress.city}, {selectedAddress.state} {selectedAddress.postalCode}
                      </Typography>
                      <Typography>{selectedAddress.country}</Typography>
                    </Box>
                  ) : null}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Items ({itemCount})
                </Typography>

                {items.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      py: 1,
                    }}
                  >
                    <Typography>
                      {item.productName} x {item.quantity}
                    </Typography>
                    <Typography fontWeight={600}>
                      ${item.lineTotal?.toFixed(2)}
                    </Typography>
                  </Box>
                ))}
              </Paper>
            )}
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Order Summary
              </Typography>

              <Box sx={{ my: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography>${subtotal.toFixed(2)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="text.secondary">Shipping</Typography>
                  <Typography color="success.main">Free</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6" fontWeight={700} color="primary">
                  ${subtotal.toFixed(2)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column' }}>
                {activeStep > 0 && (
                  <Button variant="outlined" onClick={handleBack}>
                    Back
                  </Button>
                )}
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleNext}
                  disabled={loading}
                  endIcon={loading ? <CircularProgress size={20} /> : <ArrowForward />}
                >
                  {activeStep === 0 ? 'Continue to Review' : 'Place Order'}
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default CheckoutPage;
