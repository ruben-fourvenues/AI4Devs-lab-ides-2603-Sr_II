import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';

export function DashboardPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">LTI — Panel</h1>
        <p className="mt-2 text-muted-foreground">
          Sistema de seguimiento de talento. Gestiona candidatos desde aquí.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Candidatos</CardTitle>
          <CardDescription>
            Añade nuevos perfiles al ATS con el formulario de alta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to="/candidates/new">Añadir candidato</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
