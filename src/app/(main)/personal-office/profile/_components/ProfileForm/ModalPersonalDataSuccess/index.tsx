'use client';

import { toast } from 'react-toastify';
import { usePathname, useRouter } from 'next/navigation';

import {
  deleteProfileThunk,
  updatePasswordThunk,
  updateProfileThunk,
} from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
import { useAppDispatch } from '@/hooks/useAppStore';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { CheckMarkIcon } from '@/assets/icons';
import type { UpdateProfileValues } from '@/types/profile';

type ModalPersonalDataSuccessProps = {
  setShowModal?: (show: boolean) => void;
  updateProfile?: boolean;
  dataToSubmitUpdate?: UpdateProfileValues | null;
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
}: ModalPersonalDataSuccessProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const singUpPage = '/signup';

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
      router.push(singUpPage);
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
      <h2 className="text-center text-stone-900 text-xl font-normal font-['Lato'] leading-loose md:text-2xl">
        {updateProfile && 'Ви дійсно бажаете оновити профіль?'}
        {deleteProfile && 'Ви дійсно бажаете видалити профіль?'}
        {changePassword && 'Ви дійсно бажаете змінити пароль?'}
      </h2>

      <div className="flex justify-center py-10">
        <CheckMarkIcon className="fill-blue-700" />
      </div>

      <div className="flex justify-center items-start gap-3 text-white">
        {deleteProfile || updateProfile || changePassword ? (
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
        ) : null}
      </div>
    </>
  );
}
