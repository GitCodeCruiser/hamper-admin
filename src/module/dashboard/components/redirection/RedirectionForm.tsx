'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import WestIcon from '@mui/icons-material/West';
import { Box, Grid, InputLabel, MenuItem, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import {
  redirectionAddSchema,
  redirectionEditSchema,
  TRedirectionEditSchemaType,
} from '../../validation/redirection/index.zod';

import PageLoader from '@/@core/components/others/PageLoader';
import {
  useRedirectionCreate,
  useRedirectionGet,
  useRedirectionUpdate,
} from '@/api/hooks/redirection/hooks';
import { PAGE_ROUTE } from '@/routes/index.route';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import CustomSelect from '@/ui/CustomSelect/CustomSelect';

const HTTP_STATUS_OPTIONS = [
  { value: 301, label: '301 - Moved Permanently' },
  { value: 302, label: '302 - Found (Temporary Redirect)' },
  { value: 307, label: '307 - Temporary Redirect' },
  { value: 308, label: '308 - Permanent Redirect' },
];

type TRedirectionFormProps = {
  /** Present => edit mode, absent => add mode */
  redirectionId?: string;
};

const RedirectionForm = ({ redirectionId }: TRedirectionFormProps) => {
  const router = useRouter();
  const isEdit = !!redirectionId;

  const form = useForm<TRedirectionEditSchemaType>({
    resolver: zodResolver(isEdit ? redirectionEditSchema() : redirectionAddSchema()),
    defaultValues: {
      ...(isEdit ? { id: redirectionId } : {}),
      source: '',
      destination: '',
      statusCode: 301,
    },
  });

  const errors = form.formState.errors;

  const onSuccess = () => {
    router.replace(PAGE_ROUTE.dashboard.redirection.list);
  };

  const { mutateAsync: redirectionSave, isPending: redirectionSaveLoading } = useRedirectionCreate({
    optionalCallback: onSuccess,
    errorCallback: () => {},
  });

  const { mutateAsync: redirectionUpdate, isPending: redirectionUpdateLoading } =
    useRedirectionUpdate({
      optionalCallback: onSuccess,
      errorCallback: () => {},
    });

  // query is disabled when id is empty (add mode)
  const { data: redirectionDetails, isLoading: redirectionDetailsLoading } = useRedirectionGet({
    id: redirectionId ?? '',
  });

  const submitLoading = redirectionSaveLoading || redirectionUpdateLoading;

  const onSubmit = (data: TRedirectionEditSchemaType) => {
    if (isEdit) {
      redirectionUpdate({ ...data, id: redirectionId });
    } else {
      redirectionSave(data);
    }
  };

  useEffect(() => {
    if (isEdit && redirectionDetails) {
      form.reset({
        id: redirectionId,
        source: redirectionDetails?.source ?? '',
        destination: redirectionDetails?.destination ?? '',
        statusCode: redirectionDetails?.statusCode ?? 301,
      });
    }
  }, [isEdit, redirectionDetails, redirectionId, form]);

  if (isEdit && redirectionDetailsLoading) {
    return <PageLoader wrapperCls="page-loader-fix" />;
  }

  return (
    <Grid container rowSpacing={3}>
      {/* Source URL / Path */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Source URL / Path*</InputLabel>
        <Controller
          control={form.control}
          name="source"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Source"
              placeholder="e.g. /old-page or https://example.com/old-page"
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.source}
              helperText={errors?.source?.message}
            />
          )}
        />
      </Grid>

      {/* Destination URL / Path */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Destination URL / Path*</InputLabel>
        <Controller
          control={form.control}
          name="destination"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Destination"
              placeholder="e.g. /new-page or https://example.com/new-page"
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.destination}
              helperText={errors?.destination?.message}
            />
          )}
        />
      </Grid>

      {/* HTTP Status Code */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF', mb: 1 }}>HTTP Status Code*</InputLabel>
        <Controller
          control={form.control}
          name="statusCode"
          render={({ field: { onChange, value } }) => (
            <Box sx={{ width: '100%' }}>
              <CustomSelect
                initialValue="Select Status Code"
                textColor="#FFFFFF"
                fullWidth
                value={value !== undefined ? String(value) : '301'}
                onChange={(e) => {
                  onChange(Number(e.target.value));
                }}
              >
                {HTTP_STATUS_OPTIONS.map((item) => (
                  <MenuItem key={item.value} value={String(item.value)}>
                    {item.label}
                  </MenuItem>
                ))}
              </CustomSelect>
              {errors?.statusCode && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                  {errors?.statusCode?.message}
                </Typography>
              )}
            </Box>
          )}
        />
      </Grid>

      {/* Buttons */}
      <Grid size={{ xs: 12 }} gap={2} display="flex">
        <CustomButtonPrimary
          variant="outlined"
          color="secondary"
          disableRipple
          disabled={submitLoading}
          startIcon={<WestIcon />}
          onClick={() => {
            router.replace(PAGE_ROUTE.dashboard.redirection.list);
          }}
        >
          Back
        </CustomButtonPrimary>

        <CustomButtonPrimary
          variant="contained"
          color="primary"
          disableRipple
          disabled={submitLoading}
          loading={submitLoading}
          onClick={form.handleSubmit(onSubmit)}
        >
          {isEdit ? 'Update' : 'Save'}
        </CustomButtonPrimary>
      </Grid>
    </Grid>
  );
};

export default RedirectionForm;
