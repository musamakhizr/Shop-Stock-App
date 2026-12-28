import { whatsappNumber } from '../phone';

test.each([
  ['0300-0000000', '923000000000'],
  ['300 0000000', '923000000000'],
  ['+92 300 0000000', '923000000000'],
  ['0092 300 0000000', '923000000000'],
  ['+44 20 0000 0000', '442000000000'],
  ['0300 000', ''],
  ['', ''],
])('whatsappNumber(%j) is %j', (text, expected) => {
  expect(whatsappNumber(text)).toBe(expected);
});
