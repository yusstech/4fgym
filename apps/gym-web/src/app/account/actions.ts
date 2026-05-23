'use server';

import { revalidatePath } from 'next/cache';
import { auth, signOut } from '@/auth';
import { updateProfile } from '@/server/profile/update';

export type ProfileActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function updateProfileAction(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'Not signed in.' };
  }

  const input = {
    fullName: String(formData.get('fullName') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    photoUrl: String(formData.get('photoUrl') ?? ''),
    emergencyContact: String(formData.get('emergencyContact') ?? ''),
    dob: String(formData.get('dob') ?? ''),
  };

  const result = await updateProfile(session.user.id, input);

  if (!result.ok) {
    return { error: result.message, fieldErrors: result.fieldErrors };
  }

  revalidatePath('/account');
  return { success: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: '/' });
}
