import InputError from '@/components/input-error';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLocale } from '@/hooks/use-locale';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

export default function DeleteUser() {
    const { t } = useLocale();
    const passwordInput = useRef<HTMLInputElement>(null);
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const closeModal = () => {
        clearErrors();
        reset();
    };

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
                <h2 className="font-display text-lg font-bold text-rose-900">{t('Delete account')}</h2>
                <p className="text-sm text-rose-700/80">{t('Permanently delete your account, CVs and all of its data.')}</p>
            </div>
            <Dialog>
                <DialogTrigger asChild>
                    <button type="button" className="btn btn-danger shrink-0">
                        {t('Delete account')}
                    </button>
                </DialogTrigger>
                <DialogContent>
                    <DialogTitle>{t('Are you sure you want to delete your account?')}</DialogTitle>
                    <DialogDescription>{t('All of your CVs and data will be permanently deleted. Enter your password to confirm.')}</DialogDescription>
                    <form className="flex flex-col gap-5" onSubmit={deleteUser}>
                        <div>
                            <label htmlFor="delete-password" className="sr-only">
                                {t('Password')}
                            </label>
                            <input
                                id="delete-password"
                                type="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder={t('Password')}
                                autoComplete="current-password"
                                className="field"
                            />
                            <InputError message={errors.password} className="mt-1.5" />
                        </div>
                        <DialogFooter className="gap-2">
                            <DialogClose asChild>
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                    {t('Cancel')}
                                </button>
                            </DialogClose>
                            <button type="submit" disabled={processing} className="btn btn-danger">
                                {t('Delete account')}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
