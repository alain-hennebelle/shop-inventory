import { useState } from 'react';
import {
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Typography,
  Box,
} from '@mui/material';

const ShippingAddressForm = ({ address, onChange, errors = {} }) => {
  const handleChange = (field) => (e) => {
    onChange({
      ...address,
      [field]: e.target.value,
    });
  };

  const handleCheckboxChange = (e) => {
    onChange({
      ...address,
      isDefault: e.target.checked,
    });
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Shipping Address
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            label="Full Name"
            fullWidth
            required
            value={address.fullName || ''}
            onChange={handleChange('fullName')}
            error={!!errors.fullName}
            helperText={errors.fullName}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="Address Line 1"
            fullWidth
            required
            value={address.addressLine1 || ''}
            onChange={handleChange('addressLine1')}
            error={!!errors.addressLine1}
            helperText={errors.addressLine1}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="Address Line 2 (Optional)"
            fullWidth
            value={address.addressLine2 || ''}
            onChange={handleChange('addressLine2')}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            label="City"
            fullWidth
            required
            value={address.city || ''}
            onChange={handleChange('city')}
            error={!!errors.city}
            helperText={errors.city}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            label="State/Province"
            fullWidth
            required
            value={address.state || ''}
            onChange={handleChange('state')}
            error={!!errors.state}
            helperText={errors.state}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            label="Postal Code"
            fullWidth
            required
            value={address.postalCode || ''}
            onChange={handleChange('postalCode')}
            error={!!errors.postalCode}
            helperText={errors.postalCode}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            label="Country"
            fullWidth
            required
            value={address.country || ''}
            onChange={handleChange('country')}
            error={!!errors.country}
            helperText={errors.country}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            label="Phone Number (Optional)"
            fullWidth
            value={address.phone || ''}
            onChange={handleChange('phone')}
          />
        </Grid>

        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={address.isDefault || false}
                onChange={handleCheckboxChange}
              />
            }
            label="Save as default address"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ShippingAddressForm;
