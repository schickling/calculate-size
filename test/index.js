import test from 'ava'
import Nightmare from 'nightmare'
import express from 'express'

const app = express()
app.use('/', express.static(process.cwd()))

let server

test.cb.before(t => server = app.listen(9000, t.end))

test.after(() => server.close())

async function calculateSize (text, options) {
  const nightmare = Nightmare()

  const url = 'http://localhost:9000/test/resources/index.html'

  return nightmare
    .goto(url)
    .wait('#ready')
    .evaluate((text, options) => calculateSize(text, options), text, options)
    .end()
}

test('one word', async t => {
  const { width, height } = await calculateSize('Hello')

  t.is(width, 36)
  t.is(height, 18)
})

test('two words', async t => {
  const { width, height } = await calculateSize('Hello world!')

  t.is(width, 82)
  t.is(height, 18)
})

test('different font family', async t => {
  const { width, height } = await calculateSize('Hello world!', {
    font: 'Verdana'
  })

  t.is(width, 96)
  t.is(height, 19)
})

test('different font size', async t => {
  const { width, height } = await calculateSize('Hello world!', {
    fontSize: '40px'
  })

  t.is(width, 206)
  t.is(height, 46)
})

test('different line height', async t => {
  const { width, height } = await calculateSize('Hello world!', {
    width: '40px',
    lineHeight: '40px'
  })

  t.is(width, 40)
  t.is(height, 80)
})

test('bold text', async t => {
  const { width, height } = await calculateSize('Hello world!', {
    fontWeight: 'bold'
  })

  t.is(width, 86)
  t.is(height, 18)
})

test('with fixed width', async t => {
  const { width, height } = await calculateSize('This is a very long text with a constraint width', {
    width: '100px',
  })

  t.is(width, 100)
  t.is(height, 72)
})

test('explicit line breaks', async t => {
  const options = { lineHeight: '24px' }
  const longest = await calculateSize('cdefg', options)

  for (const newline of ['\n', '\r\n', '\r']) {
    const multiline = await calculateSize('ab' + newline + 'cdefg', options)
    t.is(multiline.width, longest.width)
    t.is(multiline.height, 48)
  }
})
