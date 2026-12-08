import { FormikTextInput } from '@mtes-mct/monitor-ui'

type InfractionHeaderType = {
  isDisabled: boolean
}
export function InfractionFormHeaderCompany({ isDisabled }: InfractionHeaderType) {
  return (
    <>
      <FormikTextInput
        disabled={isDisabled}
        isErrorMessageHidden
        isUndefinedWhenDisabled
        label="Nom de la personne morale"
        name="companyName"
      />

      <FormikTextInput
        data-cy="infraction-form-controlledPersonIdentity"
        disabled={isDisabled}
        isErrorMessageHidden
        isUndefinedWhenDisabled
        label="Identité de la personne contrôlée"
        name="controlledPersonIdentity"
      />
    </>
  )
}
