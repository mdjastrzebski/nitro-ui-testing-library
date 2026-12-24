/** On a device, the native input holds the text. */
export function getTextInputValue(host: any): string {
  return host.refValue?.text ?? host.props.initialText ?? ''
}
