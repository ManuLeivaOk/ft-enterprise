'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { Checkbox } from 'primereact/checkbox';
import { classNames } from 'primereact/utils';

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof RegisterForm | 'acceptTerms', string>>;

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = (data: RegisterForm, terms: boolean): FormErrors => {
    const newErrors: FormErrors = {};
    if (!data.name.trim()) newErrors.name = 'Ingresa tu nombre completo';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!data.email.trim()) newErrors.email = 'Ingresa tu correo';
    else if (!emailRegex.test(data.email)) newErrors.email = 'Correo inválido';

    if (!data.password) newErrors.password = 'Ingresa una contraseña';
    else if (data.password.length < 8)
      newErrors.password = 'Mínimo 8 caracteres';

    if (!data.confirmPassword) newErrors.confirmPassword = 'Confirma tu contraseña';
    else if (data.confirmPassword !== data.password)
      newErrors.confirmPassword = 'Las contraseñas no coinciden';

    if (!terms) newErrors.acceptTerms = 'Debes aceptar los términos';

    return newErrors;
  };

  const isFormValid = useMemo(() => {
    const v = validate(formData, acceptTerms);
    return Object.keys(v).length === 0;
  }, [formData, acceptTerms]);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setTouched({ ...touched, [e.target.name]: true });
    setErrors(validate(formData, acceptTerms));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentErrors = validate(formData, acceptTerms);
    setErrors(currentErrors);
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    if (Object.keys(currentErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Error al registrar');

      alert('Cuenta creada con éxito 🎉');
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      setAcceptTerms(false);
      setTouched({});
      setErrors({});
    } catch (err) {
      console.error(err);
      alert('No se pudo crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  const passwordFooter = (
    <div className="mt-2">
      <Divider />
      <ul className="m-0 pl-3" style={{ listStyle: 'disc' }}>
        <li>Usa al menos 8 caracteres</li>
        <li>Incluye mayúsculas, minúsculas y números</li>
      </ul>
    </div>
  );

  const header = (
    <div className="flex align-items-center gap-2 px-5 pt-5">
      <span className="pi pi-user-plus text-primary text-2xl mr-1" />
      <div>
        <h2 className="m-0">Crear cuenta</h2>
        <small className="text-600">Regístrate para comenzar a usar la app</small>
      </div>
    </div>
  );

  return (
    <div className="auth-bg flex align-items-center justify-content-center min-h-screen">
      <Card
        header={header}
        className="w-full md:w-7 lg:w-5 xl:w-4 shadow-4 border-round-2xl glass-card"
      >
        <form onSubmit={handleSubmit} className="p-fluid">
          <div className="field mb-4">
            <span className="p-float-label">
              <InputText
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!(touched.name && errors.name)}
                className={classNames({ 'p-invalid': touched.name && !!errors.name })}
              />
              <label htmlFor="name">Nombre completo</label>
            </span>
          </div>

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
                feedback
                footer={passwordFooter}
                aria-invalid={!!(touched.password && errors.password)}
                className={classNames({ 'p-invalid': touched.password && !!errors.password })}
              />
              <label htmlFor="password">Contraseña</label>
            </span>
          </div>

          <div className="field mb-4">
            <span className="p-float-label">
              <Password
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                onBlur={(e) => handleBlur(e as unknown as React.FocusEvent<HTMLInputElement>)}
                toggleMask
                feedback={false}
                aria-invalid={!!(touched.confirmPassword && errors.confirmPassword)}
                className={classNames({ 'p-invalid': touched.confirmPassword && !!errors.confirmPassword })}
              />
              <label htmlFor="confirmPassword">Confirmar contraseña</label>
            </span>
          </div>

          <div className="flex align-items-center gap-2 mb-3">
            <Checkbox
              inputId="terms"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(!!e.checked);
                setErrors(validate(formData, !!e.checked));
              }}
            />
            <label htmlFor="terms" className="cursor-pointer">
              Acepto los <a className="text-primary" href="#" onClick={(ev) => ev.preventDefault()}>términos y condiciones</a>
            </label>
          </div>
          {/* Mensajes de error ocultos a petición, mantenemos solo el estilo del input */}

          <Divider />

          <div className="grid align-items-center">
            <div className="col-12">
              <Button
                type="submit"
                label={loading ? 'Creando cuenta...' : 'Crear cuenta'}
                icon="pi pi-user-plus"
                loading={loading}
                disabled={!isFormValid || loading}
                className="w-full p-button-rounded"
                size="large"
              />
            </div>
            <div className="col-12 text-center mt-2">
              <small className="text-600">
                ¿Ya tienes cuenta?{' '}
                <Link className="text-primary font-medium" href="/auth/login">Inicia sesión</Link>
              </small>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
