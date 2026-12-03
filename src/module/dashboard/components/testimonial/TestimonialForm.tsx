'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import WestIcon from '@mui/icons-material/West';
import { Grid, InputLabel } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import {
  testimonialAddSchema,
  testimonialEditSchema,
  TTestimonialAddSchemaType,
  TTestimonialEditSchemaType,
} from '../../validation/testimonial/index.zod';

import PageLoader from '@/@core/components/others/PageLoader';
import {
  useTestimonialCreate,
  useTestimonialGet,
  useTestimonialUpdate,
} from '@/api/hooks/testimonial/hooks';
import { PAGE_ROUTE } from '@/routes/index.route';
import { TSeoStaticSlug } from '@/types/apps/seo/index.type';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';

type TTestimonialFormProps = {
  /** Present => edit mode, absent => add mode */
  testimonialId?: string;
  /** Add mode only */
  pageSlug?: TSeoStaticSlug;
  pageName?: string;
};

const TestimonialForm = ({ testimonialId, pageSlug, pageName }: TTestimonialFormProps) => {
  const router = useRouter();
  const isEdit = !!testimonialId;

  const form = useForm<TTestimonialEditSchemaType>({
    resolver: zodResolver(
      (isEdit ? testimonialEditSchema() : testimonialAddSchema()) as ReturnType<
        typeof testimonialEditSchema
      >,
    ),
    defaultValues: {
      title: '',
      description: '',
      company: '',
      ...(isEdit ? {} : { pageName, pageSlug }),
    },
  });

  const errors = form.formState.errors;

  const { mutateAsync: testimonialSave, isPending: testimonialSaveLoading } = useTestimonialCreate({
    optionalCallback: () => {
      router.replace(PAGE_ROUTE.dashboard.lifestyle.testimonial.list);
    },
    errorCallback: () => {},
  });

  const { mutateAsync: testimonialUpdate, isPending: testimonialUpdateLoading } =
    useTestimonialUpdate({
      optionalCallback: () => {
        // router.replace(PAGE_ROUTE.dashboard.testimonial.list);
      },
      errorCallback: () => {},
    });

  // query is disabled when id is empty (add mode)
  const { data: testimonialDetails, isLoading: testimonialDetailsLoading } = useTestimonialGet({
    id: testimonialId ?? '',
  });

  const submitLoading = testimonialSaveLoading || testimonialUpdateLoading;

  const onSubmit = (data: TTestimonialEditSchemaType) => {
    // console.log(data, '@TEST');

    if (isEdit) {
      testimonialUpdate(data);
    } else {
      testimonialSave(data as TTestimonialAddSchemaType);
    }
  };

  useEffect(() => {
    if (!isEdit) {
      if (pageSlug && pageName) {
        form.reset({
          pageName,
          pageSlug,
        } as unknown as TTestimonialEditSchemaType);
      }
    } else if (testimonialDetails) {
      form.reset({
        id: testimonialId,
        title: testimonialDetails?.title ?? '',
        description: testimonialDetails?.description ?? '',
        company: testimonialDetails?.company ?? '',
      });
    }

    return () => {};
  }, [
    form.reset,
    testimonialId,
    testimonialDetails?.title,
    testimonialDetails?.description,
    testimonialDetails?.company,
    testimonialDetails,
    form,
    isEdit,
    pageName,
    pageSlug,
  ]);

  if (isEdit && testimonialDetailsLoading) {
    return <PageLoader wrapperCls="page-loader-fix" />;
  }

  return (
    <Grid container rowSpacing={3}>
      {/* Comment */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Comment*</InputLabel>
        <Controller
          control={form.control}
          name="description"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Comment"
              placeholder="Enter comment"
              value={value ?? ''}
              onChange={onChange}
              multiline
              rows={3}
              error={!!errors?.description}
              helperText={errors?.description?.message}
            />
          )}
        />
      </Grid>

      {/* Name */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Name*</InputLabel>
        <Controller
          control={form.control}
          name="title"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Name"
              placeholder="Enter name"
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.title}
              helperText={errors?.title?.message}
            />
          )}
        />
      </Grid>

      {/* Company */}
      <Grid size={{ xs: 12 }}>
        <InputLabel sx={{ color: '#FFFFFF' }}>Company*</InputLabel>
        <Controller
          control={form.control}
          name="company"
          render={({ field: { onChange, value } }) => (
            <InputFieldCommon
              labelName="Company name"
              placeholder="Enter company"
              value={value ?? ''}
              onChange={onChange}
              error={!!errors?.company}
              helperText={errors?.company?.message}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12 }} gap={2} display="flex">
        <CustomButtonPrimary
          variant="outlined"
          color="secondary"
          disableRipple
          disabled={submitLoading}
          startIcon={<WestIcon />}
          onClick={() => {
            router.replace(PAGE_ROUTE.dashboard.lifestyle.testimonial.list);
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

export default TestimonialForm;
