import { saveReturnTo, takeReturnTo, pendingJoinCode, joinLinkFor, clearReturnTo } from '../lib/returnTo'

describe('returnTo (bring signed-out users back to the link they opened)', () => {
  beforeEach(() => clearReturnTo())

  test('a student goes back to the saved join link', () => {
    saveReturnTo('/student/join-room?code=ABC123')
    expect(takeReturnTo('student')).toBe('/student/join-room?code=ABC123')
  })

  test('reading the saved path twice gives the same answer; clearing it ends it', () => {
    saveReturnTo('/student/session/ABC123')
    expect(takeReturnTo('student')).toBe('/student/session/ABC123')
    expect(takeReturnTo('student')).toBe('/student/session/ABC123')
    clearReturnTo()
    expect(takeReturnTo('student')).toBe('/student')
  })

  test('a path for the other role falls back to the dashboard', () => {
    saveReturnTo('/student/join-room?code=ABC123')
    expect(takeReturnTo('teacher')).toBe('/teacher')
    saveReturnTo('/teacher/room/1')
    expect(takeReturnTo('student')).toBe('/student')
  })

  test('external or protocol-relative paths are ignored', () => {
    saveReturnTo('//evil.example/student')
    expect(takeReturnTo('student')).toBe('/student')
    saveReturnTo('https://evil.example/student')
    expect(takeReturnTo('student')).toBe('/student')
  })

  test('nothing saved → dashboard for the role', () => {
    expect(takeReturnTo('teacher')).toBe('/teacher')
    expect(takeReturnTo(undefined)).toBe('/student')
  })

  test('pendingJoinCode reads the code from a join or session link', () => {
    saveReturnTo('/student/join-room?code=abc123')
    expect(pendingJoinCode()).toBe('ABC123')
    saveReturnTo('/student/session/XYZ789')
    expect(pendingJoinCode()).toBe('XYZ789')
    saveReturnTo('/student/profile')
    expect(pendingJoinCode()).toBeNull()
  })

  test('joinLinkFor builds a link under the router basename', () => {
    expect(joinLinkFor('ABC123')).toBe(`${window.location.origin}/spandan/student/join-room?code=ABC123`)
  })
})
