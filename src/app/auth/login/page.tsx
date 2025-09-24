'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { classNames } from 'primereact/utils';

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const [formData, setFormData] = useState<LoginForm>({ email: '', password: '' });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = (data: LoginForm) => {
    const errors: Partial<Record<keyof LoginForm, string>> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!data.email.trim()) errors.email = 'Ingresa tu correo';
    else if (!emailRegex.test(data.email)) errors.email = 'Correo inválido';
    if (!data.password) errors.password = 'Ingresa tu contraseña';
    return errors;
  };

  const errors = useMemo(() => validate(formData), [formData]);
  const isFormValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      setTouched({ email: true, password: true });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Error al iniciar sesión');
      alert('¡Bienvenido! ✅');
      // Aquí podrías redirigir con next/navigation
    } catch (err) {
      console.error(err);
      alert('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  const header = (
    <div className="flex align-items-center gap-2 px-5 pt-5">
      <span className="pi pi-sign-in text-primary text-2xl mr-1" />
      <div>
        <h2 className="m-0">Iniciar sesión</h2>
        <small className="text-600">Accede para continuar</small>
      </div>
    </div>
  );

  return (
    <div className="auth-bg flex align-items-center justify-content-center min-h-screen">
      <Card header={header} className="w-full md:w-7 lg:w-5 xl:w-4 shadow-4 border-round-2xl glass-card">
        <form onSubmit={handleSubmit} className="p-fluid">
          <div className="field mb-4">
            <span className="p-float-label">
              <InputText
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!(touched.email && errors.email)}
                className={classNames({ 'p-invalid': touched.email && !!errors.email })}
              />
              <label htmlFor="email">Correo electrónico</label>
            </span>
          </div>

          <div className="field mb-4">
            <span className="p-float-label">
              <Password
                id="password"
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                onBlur={(e) => handleBlur(e as unknown as React.FocusEvent<HTMLInputElement>)}
                toggleMask
                feedback={false}
                aria-invalid={!!(touched.password && errors.password)}
                className={classNames({ 'p-invalid': touched.password && !!errors.password })}
              />
              <label htmlFor="password">Contraseña</label>
            </span>
          </div>

          <Divider />

          <div className="grid align-items-center">
            <div className="col-12">
              <Button
                type="submit"
                label={loading ? 'Ingresando...' : 'Ingresar'}
                icon="pi pi-sign-in"
                loading={loading}
                disabled={!isFormValid || loading}
                className="w-full p-button-rounded"
                size="large"
              />
            </div>
            <div className="col-12 text-center mt-2">
              <small className="text-600">
                ¿Aún no tienes cuenta?{' '}
                <Link className="text-primary font-medium" href="/auth/register">Regístrate</Link>
              </small>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}


