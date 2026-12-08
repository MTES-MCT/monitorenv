import { FormikTextInput } from '@mtes-mct/monitor-ui'

type InfractionHeaderType = {
  isDisabled: boolean
}
export function InfractionFormHeaderIndividual({ isDisabled }: InfractionHeaderType) {
  return (
    <FormikTextInput
      data-cy="infraction-form-controlledPersonIdentity"
      disabled={isDisabled}
      isErrorMessageHidden
      isUndefinedWhenDisabled
      label="Identité de la personne contrôlée"
      name="controlledPersonIdentity"
    />
  )
}
