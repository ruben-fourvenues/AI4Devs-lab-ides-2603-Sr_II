import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  CreateCandidateError,
  createCandidate,
  type CandidatePublic,
} from '../api/candidates';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  candidateFormSchema,
  type CandidateFormValues,
} from '../features/candidates/candidateFormSchema';

const defaultValues: CandidateFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: '',
  workExperience: '',
  cv: undefined,
};

const cvAccept =
  '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export function NewCandidatePage() {
  const [created, setCreated] = useState<CandidatePublic | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateFormSchema),
    defaultValues,
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const formData = new FormData();
    formData.append('firstName', values.firstName);
    formData.append('lastName', values.lastName);
    formData.append('email', values.email);
    formData.append('phone', values.phone);
    formData.append('address', values.address);
    formData.append('education', values.education);
    formData.append('workExperience', values.workExperience);
    if (values.cv) {
      formData.append('cv', values.cv);
    }

    try {
      const candidate = await createCandidate(formData);
      setCreated(candidate);
      reset(defaultValues);
      setFileInputKey((k) => k + 1);
    } catch (e) {
      if (e instanceof CreateCandidateError) {
        setSubmitError(e.message);
      } else {
        setSubmitError(
          'Ha ocurrido un error inesperado. Inténtalo de nuevo.',
        );
      }
    }
  });

  const handleAddAnother = () => {
    setCreated(null);
    setSubmitError(null);
    setFileInputKey((k) => k + 1);
  };

  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-8 sm:px-6 lg:max-w-2xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" asChild className="w-fit px-0">
          <Link to="/">← Volver al panel</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nuevo candidato</CardTitle>
          <CardDescription>
            Completa los datos. El CV es opcional (PDF o DOCX, máx. 10 MiB).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {created && (
            <Alert variant="success">
              <AlertTitle>Candidato añadido</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>
                  <span className="font-medium text-emerald-950 dark:text-emerald-50">
                    {created.firstName} {created.lastName}
                  </span>{' '}
                  se ha registrado correctamente (ID {created.id}).
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button type="button" variant="secondary" onClick={handleAddAnother}>
                    Añadir otro candidato
                  </Button>
                  <Button type="button" variant="outline" asChild>
                    <Link to="/">Volver al panel</Link>
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {submitError && (
            <Alert variant="destructive">
              <AlertTitle>No se pudo guardar</AlertTitle>
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nombre</Label>
                <Input
                  id="firstName"
                  autoComplete="given-name"
                  disabled={isSubmitting}
                  {...register('firstName')}
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.firstName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Apellido</Label>
                <Input
                  id="lastName"
                  autoComplete="family-name"
                  disabled={isSubmitting}
                  {...register('lastName')}
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                disabled={isSubmitting}
                {...register('email')}
              />
              {errors.email && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                disabled={isSubmitting}
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Dirección</Label>
              <Textarea
                id="address"
                rows={3}
                disabled={isSubmitting}
                {...register('address')}
              />
              {errors.address && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="education">Educación</Label>
              <Textarea
                id="education"
                rows={4}
                disabled={isSubmitting}
                {...register('education')}
              />
              {errors.education && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.education.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="workExperience">Experiencia laboral</Label>
              <Textarea
                id="workExperience"
                rows={4}
                disabled={isSubmitting}
                {...register('workExperience')}
              />
              {errors.workExperience && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.workExperience.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cv">CV (opcional)</Label>
              <Input
                key={fileInputKey}
                id="cv"
                type="file"
                accept={cvAccept}
                disabled={isSubmitting}
                {...register('cv', {
                  setValueAs: (value: FileList | undefined) =>
                    value?.[0] ?? undefined,
                })}
              />
              {errors.cv && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.cv.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row">
              <Button type="submit" disabled={isSubmitting} className="sm:w-auto">
                {isSubmitting ? 'Enviando…' : 'Registrar candidato'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                asChild
              >
                <Link to="/">Cancelar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
