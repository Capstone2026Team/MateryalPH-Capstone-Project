export function normalizeDartPrimitiveSerializer(contents) {
  if (!/\bimplements PrimitiveSerializer</u.test(contents) ||
      (contents.match(/\b_serializeProperties\(/gu) ?? []).length !== 1) {
    return contents;
  }

  // Primitive unions serialize their value directly. The generator still emits
  // this empty helper, including an unused optional parameter.
  return contents.replace(
    /^  Iterable<Object\?> _serializeProperties\(\r?\n    Serializers serializers,\r?\n    \w+ object, \{\r?\n    FullType specifiedType = FullType\.unspecified,\r?\n  \}\) sync\* \{\r?\n  \}\r?\n\r?\n/mu,
    "",
  );
}
