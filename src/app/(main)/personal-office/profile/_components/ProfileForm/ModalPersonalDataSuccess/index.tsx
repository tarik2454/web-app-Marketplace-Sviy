'use client';

import { useRouter } from 'next/navigation';

import { toast } from 'react-toastify';

import { CheckMarkIcon } from '@/assets/icons';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch } from '@/hooks/useAppStore';
import {
  deleteProfileThunk,
  updatePasswordThunk,
  updateProfileThunk,
} from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
import type { TUpdateProfileValues } from '@/types/profile';

type TModalPersonalDataSuccessProps = {
  setShowModal?: (show: boolean) => void;
  updateProfile?: boolean;
  dataToSubmitUpdate?: TUpdateProfileValues | null;
  deleteProfile?: boolean;
  changePassword?: boolean;
  passwordToSubmitUpdate?: { password: string; new_password: string };
};

export default function ModalPersonalDataSuccess({
  setShowModal,
  updateProfile,
  dataToSubmitUpdate,
  deleteProfile,
  changePassword,
  passwordToSubmitUpdate,
}: TModalPersonalDataSuccessProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const handleUpdateProfile = async () => {
    if (!dataToSubmitUpdate) return;

    const { full_name, address, phone, email } = dataToSubmitUpdate;
    try {
      await dispatch(
        updateProfileThunk({ full_name, address, phone, email })
      ).unwrap();
      setShowModal?.(false);
      toast.success('Ваш профіль успішно оновлено');
    } catch (error) {
      setShowModal?.(false);
      toast.error(getFailureMessage(error));
    }
  };

  const handleDeleteProfile = async () => {
    try {
      await dispatch(deleteProfileThunk()).unwrap();
      setShowModal?.(false);
      toast.success('Ваш профіль успішно видалено');
      router.push(ROUTES.SIGN_UP);
    } catch (error) {
      setShowModal?.(false);
      toast.error(getFailureMessage(error));
    }
  };

  const handleUpdatePassword = async () => {
    if (!passwordToSubmitUpdate) return;
    try {
      await dispatch(updatePasswordThunk(passwordToSubmitUpdate)).unwrap();
      setShowModal?.(false);
      toast.success('Ваш пароль успішно змінено');
    } catch (error) {
      setShowModal?.(false);
      toast.error(getFailureMessage(error));
    }
  };

  return (
    <>
      <h2 className="text-center font-['Lato'] text-xl font-normal leading-loose text-stone-900 md:text-2xl">
        {updateProfile && 'Ви дійсно бажаете оновити профіль?'}
        {deleteProfile && 'Ви дійсно бажаете видалити профіль?'}
        {changePassword && 'Ви дійсно бажаете змінити пароль?'}
      </h2>

      <div className="flex justify-center py-10">
        <CheckMarkIcon className="fill-blue-700" />
      </div>

      <div className="flex items-start justify-center gap-3 text-white">
        {(deleteProfile || updateProfile || changePassword) && (
          <>
            <OrangeButton onClick={() => setShowModal?.(false)}>
              Ні
            </OrangeButton>
            {updateProfile && (
              <OrangeButton onClick={handleUpdateProfile}>Так</OrangeButton>
            )}
            {deleteProfile && (
              <OrangeButton onClick={handleDeleteProfile}>Так</OrangeButton>
            )}
            {changePassword && (
              <OrangeButton onClick={handleUpdatePassword}>Так</OrangeButton>
            )}
          </>
        )}
      </div>
    </>
  );
}
