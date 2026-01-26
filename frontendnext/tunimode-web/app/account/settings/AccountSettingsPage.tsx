"use client";

import { Protected } from "@/src/components/app/Protected";
import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { useAccountSettings } from "./hooks/useAccountSettings";
import GeneralTab from "./tabs/GeneralTab";
import SalesTab from "./tabs/SalesTab";
import SecurityTab from "./tabs/SecurityTab";
import PasswordPromptModal from "./modals/PasswordPromptModal";

export default function AccountSettingsPage() {
  const {
    user,
    tab,
    setTab,
    message,
    error,
    isSaving,
    name,
    address,
    cityId,
    cityOptions,
    citiesLoading,
    citiesError,
    description,
    email,
    phone,
    newPassword,
    confirmNewPassword,
    avatarFile,
    avatarUrl,
    avatarPreview,
    avatarError,
    fileInputRef,
    shippingPrice,
    freeShippingThreshold,
    deliveryAvailable,
    pickupOnSite,
    paymentInPerson,
    paymentOnline,
    hasGeneralChanges,
    hasSecurityChanges,
    hasSalesChanges,
    hasValidPasswordChange,
    passwordPromptOpen,
    passwordPromptValue,
    passwordPromptError,
    setName,
    setAddress,
    setCityId,
    setDescription,
    setEmail,
    setPhone,
    setNewPassword,
    setConfirmNewPassword,
    setShippingPrice,
    setFreeShippingThreshold,
    setDeliveryAvailable,
    setPickupOnSite,
    setPaymentInPerson,
    setPaymentOnline,
    setAvatarError,
    setPasswordPromptValue,
    handleAvatarSelect,
    handleUpdateGeneral,
    handleUpdateSales,
    openPasswordPrompt,
    closePasswordPrompt,
    confirmPasswordPrompt,
  } = useAccountSettings();

  return (
    <Protected>
      <main className="min-h-screen bg-background text-foreground">
        <AppHeader />

        <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
          <h1 className="text-2xl font-semibold">Paramètres du compte</h1>

          {message && (
            <div className="rounded-lg border bg-green-100 p-3 text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-lg border bg-red-100 p-3 text-red-700">
              {error}
            </div>
          )}

          <TabMenu
            activeKey={tab}
            onChange={(key) => setTab(key as typeof tab)}
            tabs={[
              { key: "general", label: "Informations générales" },
              { key: "security", label: "Sécurité" },
              {
                key: "sales",
                label: "Parametres de vente",
                hidden: user?.role !== "seller",
              },
            ]}
          />

          {tab === "general" && (
            <GeneralTab
              name={name}
              address={address}
              cityId={cityId}
              cityOptions={cityOptions}
              citiesLoading={citiesLoading}
              citiesError={citiesError}
              description={description}
              avatarFile={avatarFile}
              avatarUrl={avatarUrl}
              avatarPreview={avatarPreview}
              avatarError={avatarError}
              isSaving={isSaving}
              isSeller={user?.role === "seller"}
              fileInputRef={fileInputRef}
              hasGeneralChanges={hasGeneralChanges}
              onNameChange={setName}
              onAddressChange={setAddress}
              onCityChange={setCityId}
              onDescriptionChange={setDescription}
              onAvatarSelect={handleAvatarSelect}
              onAvatarError={() => setAvatarError(true)}
              onSave={handleUpdateGeneral}
            />
          )}

          {tab === "security" && (
            <SecurityTab
              email={email}
              phone={phone}
              newPassword={newPassword}
              confirmNewPassword={confirmNewPassword}
              isSaving={isSaving}
              hasSecurityChanges={hasSecurityChanges}
              hasValidPasswordChange={hasValidPasswordChange}
              onEmailChange={setEmail}
              onPhoneChange={setPhone}
              onNewPasswordChange={setNewPassword}
              onConfirmNewPasswordChange={setConfirmNewPassword}
              onOpenPasswordPrompt={openPasswordPrompt}
            />
          )}

          {tab === "sales" && user?.role === "seller" && (
            <SalesTab
              shippingPrice={shippingPrice}
              freeShippingThreshold={freeShippingThreshold}
              deliveryAvailable={deliveryAvailable}
              pickupOnSite={pickupOnSite}
              paymentInPerson={paymentInPerson}
              paymentOnline={paymentOnline}
              isSaving={isSaving}
              hasSalesChanges={hasSalesChanges}
              onShippingPriceChange={setShippingPrice}
              onFreeShippingThresholdChange={setFreeShippingThreshold}
              onDeliveryAvailableChange={setDeliveryAvailable}
              onPickupOnSiteChange={setPickupOnSite}
              onPaymentInPersonChange={setPaymentInPerson}
              onPaymentOnlineChange={setPaymentOnline}
              onSave={handleUpdateSales}
            />
          )}

          <PasswordPromptModal
            open={passwordPromptOpen}
            value={passwordPromptValue}
            error={passwordPromptError}
            onChange={setPasswordPromptValue}
            onClose={closePasswordPrompt}
            onConfirm={confirmPasswordPrompt}
          />
        </div>
      </main>
    </Protected>
  );
}
