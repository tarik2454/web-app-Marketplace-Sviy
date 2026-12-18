'use client';

import { useEffect, useState } from 'react';

import { ErrorMessage, Field, useFormikContext } from 'formik';

import {
  TDirectoryEntry,
  TDirectoryKind,
  getDirectory,
} from '@/server/delivery';

import type { TOrderFormValues } from '../../_types/order-form';

function DirectoryField({
  kind,
  city = '',
  name,
  label,
  onChange,
}: {
  kind: TDirectoryKind;
  city?: string;
  name: 'city' | 'street' | 'warehouse';
  label: string;
  onChange: (value: string) => void;
}) {
  const { values } = useFormikContext<TOrderFormValues>();
  const [items, setItems] = useState<TDirectoryEntry[]>([]);
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getDirectory(kind, city, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setItems(result);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [kind, city, attempt]);
  return (
    <div className="mb-4">
      <label className="block">
        {label}
        <select
          className="block w-full rounded-default border p-3"
          name={name}
          value={values[name]}
          disabled={!loaded || error}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">
            {loaded ? 'Оберіть зі списку' : 'Завантаження…'}
          </option>
          {items.map((item) => (
            <option key={item.ref} value={item.ref}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      {loaded && !items.length && (
        <p role="status">Немає доступних варіантів.</p>
      )}
      {error && (
        <p role="alert">
          Довідник недоступний.{' '}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setError(false);
              setAttempt((value) => value + 1);
            }}
          >
            Повторити
          </button>
        </p>
      )}
      <ErrorMessage name={name} component="p" className="error" />
    </div>
  );
}

export default function SelectPostoffice() {
  const { values, setValues, setFieldValue } =
    useFormikContext<TOrderFormValues>();
  const byAddress = values.deliveryByAddressPicked;
  function changeCity(city: string) {
    void setValues((current) => ({
      ...current,
      city,
      warehouse: '',
      street: '',
    }));
  }
  return (
    <div>
      <DirectoryField
        kind="cities"
        name="city"
        label="Місто доставки"
        onChange={changeCity}
      />
      <label className="mb-4 flex items-center gap-3">
        <Field type="checkbox" name="deliveryByAddressPicked" />
        Кур’єр на вашу адресу
      </label>
      {values.city && !byAddress && (
        <DirectoryField
          key={values.city}
          kind="warehouses"
          city={values.city}
          name="warehouse"
          label="Відділення"
          onChange={(value) => void setFieldValue('warehouse', value)}
        />
      )}
      {values.city && byAddress && (
        <DirectoryField
          key={values.city + '-streets'}
          kind="streets"
          city={values.city}
          name="street"
          label="Вулиця"
          onChange={(value) => void setFieldValue('street', value)}
        />
      )}
      {byAddress && (
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries({
            homeAddress: 'Дім',
            apartmentAddress: 'Квартира',
            exitAddress: 'Під’їзд',
            floorAddress: 'Поверх',
          }).map(([name, label]) => (
            <label key={name}>
              {label}
              <Field
                name={name}
                className="block w-full rounded-default border p-3"
              />
              <ErrorMessage name={name} component="span" className="error" />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
