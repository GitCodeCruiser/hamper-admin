'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import WestIcon from '@mui/icons-material/West';
import { Box, Grid, InputLabel, Typography, useTheme } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import PageLoader from '@/@core/components/others/PageLoader';
import { mediaUrl } from '@/api/endpoints';
import { useLocationHierarchy } from '@/api/hooks/location/hooks';
import {
  useCityListCreate,
  useCityListGet,
  useCityListUpdate,
} from '@/api/hooks/master/city-list/hooks';
import ImgPreviewMainComp from '@/components/Other/ImgMainComp/ImgPreviewMainComp';
import SingleImgMainComp from '@/components/Other/ImgMainComp/SingleImgMainComp';
import { DEFAULT_THUMBNAILS, IMAGE_ASPECT_RATIO_DEFINE } from '@/constant';
import {
  cityListAddSchema,
  cityListEditSchema,
  TCityListEditSchemaType,
} from '@/module/dashboard/validation/master/city-list/index.zod';
import { PAGE_ROUTE } from '@/routes/index.route';
import { TEachLocationCountry, TEachLocationState } from '@/types/apps/location/index.type';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import CustomAutocomplete from '@/ui/CustomAutocomplete/CustomAutocomplete';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import PlusIconUpload from '@/ui/Icons/PlusIconUpload';

type TCityListFormProps = {
  /** Present => edit mode, absent => add mode */
  cityListId?: string;
};

const CityListForm = ({ cityListId }: TCityListFormProps) => {
  const isEdit = !!cityListId;
  const router = useRouter();
  const theme = useTheme();

  const [thumbnailImage, setThumbnailImage] = useState<File | string | null>(null);
  const [thumbnailImageSize, setThumbnailImageSize] = useState<number | null>(null);

  const handleSelectDefaultThumbnail = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const filename = url.split('/').pop() || 'thumbnail.png';
      const file = new File([blob], filename, { type: blob.type });

      setThumbnailImage(() => file);
      setThumbnailImageSize(() => file.size);
      form.setValue('image', file);
      form.clearErrors('image');
    } catch (error) {
      console.error('Error setting default thumbnail image:', error);
    }
  };

  const form = useForm<TCityListEditSchemaType>({
    resolver: zodResolver(
      (isEdit ? cityListEditSchema() : cityListAddSchema()) as ReturnType<
        typeof cityListEditSchema
      >,
    ),
    defaultValues: {
      name: '',
      stateId: '',
      countryId: '',
      country: '',
      state: '',
      priority: '',
    },
  });

  const errors = form.formState.errors;
  const selectedCountry = form.watch('country');
  const selectedState = form.watch('state');

  const { countryListRaw, stateListRaw, onCountryChange, onStateChange } = useLocationHierarchy({
    countrySearch: selectedCountry,
    stateSearch: selectedState,
    citySearch: '',
  });

  const countryListData = useMemo(() => countryListRaw || [], [countryListRaw]);
  const statesListData = useMemo(() => stateListRaw || [], [stateListRaw]);

  const { mutateAsync: citySave, isPending: citySaveLoading } = useCityListCreate({
    optionalCallback: () => {
      router.replace(PAGE_ROUTE.dashboard.master.cityList.list);
    },
    errorCallback: () => {},
  });

  const { mutateAsync: cityUpdate, isPending: cityUpdateLoading } = useCityListUpdate({
    optionalCallback: () => {
      router.replace(PAGE_ROUTE.dashboard.master.cityList.list);
    },
    errorCallback: () => {},
  });

  // query is disabled when id is empty (add mode)
  const { data: cityDetails, isLoading: cityDetailsLoading } = useCityListGet({
    id: cityListId ?? '',
  });

  const submitLoading = citySaveLoading || cityUpdateLoading;

  const onSubmit = (data: TCityListEditSchemaType) => {
    const formData = new FormData();
    if (isEdit) {
      formData.append('id', cityListId);
    }
    formData.append('name', data?.name ?? '');
    formData.append('stateId', data?.stateId ?? '');
    formData.append('countryId', data?.countryId ?? '');
    formData.append('priority', data?.priority ?? '');
    if (data?.image) {
      formData.append('image', data?.image);
    }
    if (isEdit) {
      cityUpdate(formData);
    } else {
      citySave(formData);
    }
  };

  useEffect(() => {
    if (isEdit && cityDetails) {
      form.reset({
        id: cityListId,
        name: cityDetails?.name ?? '',
        stateId: cityDetails?.stateId ?? '',
        countryId: cityDetails?.countryId ?? '',
        state: cityDetails?.state?.name,
        country: cityDetails?.country?.name,
        priority:
          cityDetails?.priority !== null && cityDetails?.priority !== undefined
            ? String(cityDetails.priority)
            : '',
        ...(cityDetails?.image && cityDetails?.image?.length > 0
          ? { image: cityDetails?.image ?? '' }
          : {}),
      });
      setThumbnailImage(() =>
        cityDetails?.image && cityDetails?.image?.length > 0 ? cityDetails?.image : null,
      );
      setThumbnailImageSize(() => cityDetails?.imageSize ?? null);
    }

    return () => {};
  }, [
    form.reset,
    cityListId,
    cityDetails?.name,
    cityDetails?.stateId,
    cityDetails?.countryId,
    cityDetails?.state?.name,
    cityDetails?.country?.name,
    cityDetails?.image,
    cityDetails?.imageSize,
    cityDetails?.priority,
    isEdit,
  ]);

  if (isEdit && cityDetailsLoading) {
    return <PageLoader wrapperCls="page-loader-fix" />;
  }

  return (
    <Grid container rowSpacing={3} columnSpacing={2}>
      {/* City Name */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>City Name*</InputLabel>
        <Controller
          control={form.control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="City Name"
              placeholder="Enter city name"
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.name}
              helperText={errors?.name?.message}
            />
          )}
        />
      </Grid>

      {/* Priority */}
      <Grid size={{ xs: 12, md: 6 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Priority (optional)</InputLabel>
        <Controller
          control={form.control}
          name="priority"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Priority"
              placeholder="e.g. 1"
              type="number"
              slotProps={{ htmlInput: { min: 1, step: 1 } }}
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.priority}
              helperText={
                errors?.priority?.message ??
                'Lower number shows first. Leave blank to sort alphabetically after numbered cities.'
              }
            />
          )}
        />
      </Grid>

      {/* Country Selection */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Country*</InputLabel>
        <CustomAutocomplete
          id={isEdit ? 'city-list-edit-country' : 'city-list-country'}
          options={countryListData}
          getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name)}
          autoComplete
          labelName="Select Country"
          noOptionsText="No Country Found"
          value={countryListData?.find((item) => item?.name === selectedCountry) || null}
          onChange={(e, value) => {
            if (value !== null) {
              const val = typeof value === 'string' ? value : (value as TEachLocationCountry).name;
              form.setValue('country', val);
              form.setValue('countryId', (value as TEachLocationCountry)._id);
              // Reset state when country changes
              form.setValue('state', '');
              form.setValue('stateId', '');
            } else {
              form.setValue('country', '');
              form.setValue('countryId', '');
              form.setValue('state', '');
              form.setValue('stateId', '');
            }
          }}
          renderOption={(props, option: TEachLocationCountry) => (
            <Box component="li" {...props} key={option?.name}>
              <Typography variant="body2">{option?.name || String(option)}</Typography>
            </Box>
          )}
          onInputChange={(_, value) => {
            if (value !== selectedCountry) {
              form.setValue('country', value);
              // form.setValue('countryId', value);
              form.clearErrors('country');
              onCountryChange(value);
            }
          }}
        />
        {errors.country ? (
          <Typography variant="body1" className="error_msg">
            {errors?.country?.message}
          </Typography>
        ) : null}
      </Grid>

      {/* State Selection */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>State{isEdit ? '*' : ''}</InputLabel>
        <CustomAutocomplete
          id={isEdit ? 'city-list-edit-state' : 'city-list-state'}
          options={statesListData}
          getOptionLabel={(option) => (typeof option === 'string' ? option : option?.name)}
          autoComplete
          labelName="Select State"
          noOptionsText="No State Found"
          value={statesListData?.find((item) => item?.name === selectedState) || null}
          onChange={(e, value) => {
            if (value !== null) {
              const val = typeof value === 'string' ? value : (value as TEachLocationState).name;
              form.setValue('state', val);
              form.setValue('stateId', (value as TEachLocationState)._id);
            } else {
              form.setValue('state', '');
              form.setValue('stateId', '');
            }
          }}
          renderOption={(props, option: TEachLocationState) => (
            <Box component="li" {...props} key={option?.name}>
              <Typography variant="body2">{option?.name || String(option)}</Typography>
            </Box>
          )}
          onInputChange={(_e, value) => {
            if (value !== selectedState) {
              form.setValue('state', value);
              form.clearErrors('state');
              onStateChange(value);
            }
          }}
        />
        {errors.state ? (
          <Typography variant="body1" className="error_msg">
            {errors?.state?.message}
          </Typography>
        ) : null}
      </Grid>

      {/* Thumbnail Image (Poster) Upload */}
      <Grid size={{ xs: 12 }}>
        <Box>
          <InputLabel
            sx={{
              color: theme.palette.common.white,
              fontSize: '14px',
              fontWeight: 500,
              mb: 1,
            }}
          >
            Thumbnail Image
          </InputLabel>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {thumbnailImage === null ? (
              <SingleImgMainComp
                needCrop
                aspectRatio={IMAGE_ASPECT_RATIO_DEFINE.thumbnailImage}
                sxForBox={{ width: '103px !important', height: '103px !important' }}
                dataValueGetter={(value) => {
                  if (value) {
                    setThumbnailImage(() => value);
                    setThumbnailImageSize(() => value.size);

                    form.setValue('image', value as File);
                    form.clearErrors('image');
                  }
                }}
                errorValueGetter={(errorMessage) => {
                  setThumbnailImageSize(() => null);
                  form.setError('image', { message: errorMessage });
                }}
              >
                <PlusIconUpload />
              </SingleImgMainComp>
            ) : (
              <ImgPreviewMainComp
                sx={{
                  width: '103px !important',
                  height: '103px !important',
                  marginBottom: '10px',
                }}
                src={
                  typeof thumbnailImage === 'string'
                    ? mediaUrl(thumbnailImage)
                    : URL?.createObjectURL(thumbnailImage)
                }
                isPreviewOnly={false}
                onDeleteHandler={(shouldDelete) => {
                  if (shouldDelete) {
                    setThumbnailImage(() => null);
                    setThumbnailImageSize(() => null);
                    form.setValue('image', undefined as unknown as File);
                  }
                }}
                imageSize={thumbnailImageSize}
              />
            )}

            <Box sx={{ flexGrow: 1, minWidth: '280px' }}>
              <InputLabel sx={{ color: '#FFFFFF', mb: 1, fontSize: '13px' }}>
                Or select from default thumbnails
              </InputLabel>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                {DEFAULT_THUMBNAILS?.map((thumb) => {
                  const isSelected =
                    thumbnailImage instanceof File
                      ? thumbnailImage.name === thumb.url.split('/').pop()
                      : typeof thumbnailImage === 'string' &&
                        (thumbnailImage.includes(thumb.url) || thumb.url.includes(thumbnailImage));

                  return (
                    <Box
                      key={thumb.id}
                      onClick={() => handleSelectDefaultThumbnail(thumb.url)}
                      sx={{
                        width: '100px',
                        height: '50px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        position: 'relative',
                        border: isSelected
                          ? `2px solid ${theme.palette.secondary.main}`
                          : '2px solid transparent',
                        boxShadow: isSelected ? `0 0 8px ${theme.palette.secondary.main}` : 'none',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                          transform: 'scale(1.04)',
                          borderColor: theme.palette.secondary.light || '#D5A85A',
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={thumb.url}
                        alt={thumb.name}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>

          {errors.image ? (
            <Typography variant="body1" className="error_msg">
              {errors?.image.message}
            </Typography>
          ) : null}
        </Box>
      </Grid>

      {/* Action Buttons */}
      <Grid size={{ xs: 12 }} gap={2} display="flex">
        <CustomButtonPrimary
          variant="outlined"
          color="secondary"
          disableRipple
          disabled={submitLoading}
          startIcon={<WestIcon />}
          onClick={() => {
            router.replace(PAGE_ROUTE.dashboard.master.cityList.list);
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

export default CityListForm;
