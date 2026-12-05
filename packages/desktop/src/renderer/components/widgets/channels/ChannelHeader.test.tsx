import React from 'react'
import { ChannelType } from '@quiet/types'
import type { UserProfile } from '@quiet/types'

import { screen } from '@testing-library/dom'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'

import { renderComponent } from '../../../testUtils/renderComponent'
import { ChannelHeaderComponent } from './ChannelHeader'
import userEvent from '@testing-library/user-event'

describe('ChannelHeader', () => {
  describe('Public', () => {
    it('hides context menu', () => {
      const result = renderComponent(
        <ChannelHeaderComponent
          channelName='general'
          channelType={ChannelType.CHANNEL}
          me={undefined}
          members={[]}
          isPublic={true}
          enableContextMenu={false}
        />
      )
      expect(result.baseElement).toMatchInlineSnapshot(`
        <body>
          <div>
            <div
              class="ChannelHeaderComponentwrapper css-18rlwdg"
            >
              <div
                class="MuiGrid-root MuiGrid-container ChannelHeaderComponentroot css-9cyib4-MuiGrid-root"
              >
                <div
                  class="MuiGrid-root MuiGrid-item css-13i4rnv-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-direction-xs-column css-1e8wl2n-MuiGrid-root"
                  >
                    <div
                      class="MuiGrid-root MuiGrid-container MuiGrid-item ChannelHeaderComponentheaderTitle ChannelHeaderComponentheaderTitleChannel css-1f064cs-MuiGrid-root"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium ChannelHeaderComponenttitle ChannelHeaderComponentbold ChannelHeaderComponentlock css-i4bv87-MuiSvgIcon-root"
                        data-testid="channelTitle-icon-public"
                        fill="currentColor"
                        focusable="false"
                        style="font-size: 16px; line-height: 24px; font-weight: 400; font-family: 'Rubik', sans-serif,Menlo Regular;"
                        viewBox="0 0 24 24"
                      >
                        <svg
                          fill="none"
                          height="24"
                          viewBox="0 0 24 24"
                          width="24"
                        >
                          <path
                            d="M15.7318 4.875L12.8818 19.125"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M10.5355 4.875L7.68555 19.125"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M6.8252 8.58594H17.7502"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M5.875 15.4141H16.8"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                        </svg>
                      </svg>
                      <h6
                        class="MuiTypography-root MuiTypography-subtitle1 MuiTypography-noWrap ChannelHeaderComponenttitle ChannelHeaderComponentbold css-ab5cf7-MuiTypography-root"
                        data-testid="channelTitle"
                        style="max-width: 724px;"
                      >
                        general
                      </h6>
                    </div>
                  </div>
                </div>
                <div
                  class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-grid-xs-true ChannelHeaderComponentactions css-s0ysqh-MuiGrid-root"
                />
              </div>
            </div>
          </div>
        </body>
      `)
    })
    it('reveals context menu', () => {
      const result = renderComponent(
        <ChannelHeaderComponent
          channelName='general'
          channelType={ChannelType.CHANNEL}
          me={undefined}
          members={[]}
          isPublic={true}
          enableContextMenu={true}
        />
      )
      expect(result.baseElement).toMatchInlineSnapshot(`
        <body>
          <div>
            <div
              class="ChannelHeaderComponentwrapper css-18rlwdg"
            >
              <div
                class="MuiGrid-root MuiGrid-container ChannelHeaderComponentroot css-9cyib4-MuiGrid-root"
              >
                <div
                  class="MuiGrid-root MuiGrid-item css-13i4rnv-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-direction-xs-column css-1e8wl2n-MuiGrid-root"
                  >
                    <div
                      class="MuiGrid-root MuiGrid-container MuiGrid-item ChannelHeaderComponentheaderTitle ChannelHeaderComponentheaderTitleChannel css-1f064cs-MuiGrid-root"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium ChannelHeaderComponenttitle ChannelHeaderComponentbold ChannelHeaderComponentlock css-i4bv87-MuiSvgIcon-root"
                        data-testid="channelTitle-icon-public"
                        fill="currentColor"
                        focusable="false"
                        style="font-size: 16px; line-height: 24px; font-weight: 400; font-family: 'Rubik', sans-serif,Menlo Regular;"
                        viewBox="0 0 24 24"
                      >
                        <svg
                          fill="none"
                          height="24"
                          viewBox="0 0 24 24"
                          width="24"
                        >
                          <path
                            d="M15.7318 4.875L12.8818 19.125"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M10.5355 4.875L7.68555 19.125"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M6.8252 8.58594H17.7502"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                          <path
                            d="M5.875 15.4141H16.8"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-width="2"
                          />
                        </svg>
                      </svg>
                      <h6
                        class="MuiTypography-root MuiTypography-subtitle1 MuiTypography-noWrap ChannelHeaderComponenttitle ChannelHeaderComponentbold css-ab5cf7-MuiTypography-root"
                        data-testid="channelTitle"
                        style="max-width: 724px;"
                      >
                        general
                      </h6>
                    </div>
                  </div>
                </div>
                <div
                  class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-grid-xs-true ChannelHeaderComponentactions css-s0ysqh-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-item ChannelHeaderComponentmenu css-13i4rnv-MuiGrid-root"
                  >
                    <button
                      aria-label="Channel menu"
                      class="MuiButtonBase-root MuiIconButton-root IconButtonroot MuiIconButton-sizeMedium css-1460yxp-MuiButtonBase-root-MuiIconButton-root"
                      data-testid="channelContextMenuButton"
                      tabindex="0"
                      type="button"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-i4bv87-MuiSvgIcon-root"
                        data-testid="MoreHorizIcon"
                        focusable="false"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>
      `)
    })
  })
  describe('Private', () => {
    it('hides context menu', () => {
      const result = renderComponent(
        <ChannelHeaderComponent
          channelName='general'
          channelType={ChannelType.CHANNEL}
          me={undefined}
          members={[]}
          isPublic={false}
          enableContextMenu={false}
        />
      )
      expect(result.baseElement).toMatchInlineSnapshot(`
        <body>
          <div>
            <div
              class="ChannelHeaderComponentwrapper css-18rlwdg"
            >
              <div
                class="MuiGrid-root MuiGrid-container ChannelHeaderComponentroot css-9cyib4-MuiGrid-root"
              >
                <div
                  class="MuiGrid-root MuiGrid-item css-13i4rnv-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-direction-xs-column css-1e8wl2n-MuiGrid-root"
                  >
                    <div
                      class="MuiGrid-root MuiGrid-container MuiGrid-item ChannelHeaderComponentheaderTitle ChannelHeaderComponentheaderTitleChannel css-1f064cs-MuiGrid-root"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium ChannelHeaderComponenttitle ChannelHeaderComponentbold ChannelHeaderComponentlock css-i4bv87-MuiSvgIcon-root"
                        data-testid="channelTitle-icon-private"
                        fill="currentColor"
                        focusable="false"
                        style="font-size: 16px; line-height: 24px; font-weight: 400; font-family: 'Rubik', sans-serif,Menlo Regular;"
                        viewBox="0 0 24 24"
                      >
                        <svg
                          fill="currentColor"
                          height="24"
                          viewBox="0 0 24 24"
                          width="24"
                        >
                          <mask
                            fill="#fff"
                            id="a"
                          >
                            <path
                              d="M5.5 11.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
                            />
                          </mask>
                          <path
                            d="M5.5 11.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
                            mask="url(#a)"
                            stroke="currentColor"
                            stroke-width="4"
                          />
                          <path
                            clip-rule="evenodd"
                            d="M7.5 10.5h2V7a2.5 2.5 0 0 1 5 0v3.5h2V7a4.5 4.5 0 1 0-9 0z"
                            fill="currentColor"
                            fill-rule="evenodd"
                            stroke-width="4"
                          />
                        </svg>
                      </svg>
                      <h6
                        class="MuiTypography-root MuiTypography-subtitle1 MuiTypography-noWrap ChannelHeaderComponenttitle ChannelHeaderComponentbold css-ab5cf7-MuiTypography-root"
                        data-testid="channelTitle"
                        style="max-width: 724px;"
                      >
                        general
                      </h6>
                    </div>
                  </div>
                </div>
                <div
                  class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-grid-xs-true ChannelHeaderComponentactions css-s0ysqh-MuiGrid-root"
                />
              </div>
            </div>
          </div>
        </body>
      `)
    })
    it('reveals context menu', () => {
      const result = renderComponent(
        <ChannelHeaderComponent
          channelName='general'
          channelType={ChannelType.CHANNEL}
          me={undefined}
          members={[]}
          isPublic={false}
          enableContextMenu={true}
        />
      )
      expect(result.baseElement).toMatchInlineSnapshot(`
        <body>
          <div>
            <div
              class="ChannelHeaderComponentwrapper css-18rlwdg"
            >
              <div
                class="MuiGrid-root MuiGrid-container ChannelHeaderComponentroot css-9cyib4-MuiGrid-root"
              >
                <div
                  class="MuiGrid-root MuiGrid-item css-13i4rnv-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-direction-xs-column css-1e8wl2n-MuiGrid-root"
                  >
                    <div
                      class="MuiGrid-root MuiGrid-container MuiGrid-item ChannelHeaderComponentheaderTitle ChannelHeaderComponentheaderTitleChannel css-1f064cs-MuiGrid-root"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium ChannelHeaderComponenttitle ChannelHeaderComponentbold ChannelHeaderComponentlock css-i4bv87-MuiSvgIcon-root"
                        data-testid="channelTitle-icon-private"
                        fill="currentColor"
                        focusable="false"
                        style="font-size: 16px; line-height: 24px; font-weight: 400; font-family: 'Rubik', sans-serif,Menlo Regular;"
                        viewBox="0 0 24 24"
                      >
                        <svg
                          fill="currentColor"
                          height="24"
                          viewBox="0 0 24 24"
                          width="24"
                        >
                          <mask
                            fill="#fff"
                            id="a"
                          >
                            <path
                              d="M5.5 11.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
                            />
                          </mask>
                          <path
                            d="M5.5 11.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
                            mask="url(#a)"
                            stroke="currentColor"
                            stroke-width="4"
                          />
                          <path
                            clip-rule="evenodd"
                            d="M7.5 10.5h2V7a2.5 2.5 0 0 1 5 0v3.5h2V7a4.5 4.5 0 1 0-9 0z"
                            fill="currentColor"
                            fill-rule="evenodd"
                            stroke-width="4"
                          />
                        </svg>
                      </svg>
                      <h6
                        class="MuiTypography-root MuiTypography-subtitle1 MuiTypography-noWrap ChannelHeaderComponenttitle ChannelHeaderComponentbold css-ab5cf7-MuiTypography-root"
                        data-testid="channelTitle"
                        style="max-width: 724px;"
                      >
                        general
                      </h6>
                    </div>
                  </div>
                </div>
                <div
                  class="MuiGrid-root MuiGrid-container MuiGrid-item MuiGrid-grid-xs-true ChannelHeaderComponentactions css-s0ysqh-MuiGrid-root"
                >
                  <div
                    class="MuiGrid-root MuiGrid-item ChannelHeaderComponentmenu css-13i4rnv-MuiGrid-root"
                  >
                    <button
                      aria-label="Channel menu"
                      class="MuiButtonBase-root MuiIconButton-root IconButtonroot MuiIconButton-sizeMedium css-1460yxp-MuiButtonBase-root-MuiIconButton-root"
                      data-testid="channelContextMenuButton"
                      tabindex="0"
                      type="button"
                    >
                      <svg
                        aria-hidden="true"
                        class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium css-i4bv87-MuiSvgIcon-root"
                        data-testid="MoreHorizIcon"
                        focusable="false"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>
      `)
    })
  })

  it('draws the member count under the channel name, as the design does', () => {
    renderComponent(
      <ChannelHeaderComponent
        channelName={'general'}
        channelType={ChannelType.CHANNEL}
        members={[]}
        me={undefined}
        isPublic={true}
        enableContextMenu={false}
        memberCount={32}
      />
    )
    expect(screen.getByTestId('channelMemberCount')).toHaveTextContent('32 members')
  })

  it('says member, singular, when there is one', () => {
    renderComponent(
      <ChannelHeaderComponent
        channelName={'general'}
        channelType={ChannelType.CHANNEL}
        members={[]}
        me={undefined}
        isPublic={true}
        enableContextMenu={false}
        memberCount={1}
      />
    )
    expect(screen.getByTestId('channelMemberCount')).toHaveTextContent('1 member')
  })
  /**
   * The DM top bar and the sidebar row for the same conversation must agree, so the header draws
   * the same badge from the same `isDmConnected` answer. A channel has no dot at all.
   */
  describe('DM presence', () => {
    const me = { userId: 'alice', nickname: 'Alice' } as UserProfile
    const bob = { userId: 'bob', nickname: 'Bob' } as UserProfile

    const renderDmHeader = (dmConnected: boolean | undefined) =>
      renderComponent(
        <ChannelHeaderComponent
          channelName='Bob'
          channelType={ChannelType.DM}
          me={me}
          members={[me, bob]}
          isPublic={false}
          enableContextMenu={false}
          dmConnected={dmConnected}
        />
      )

    afterEach(cleanup)

    it('lights the header badge when the conversation is online', () => {
      const result = renderDmHeader(true)
      const badge = result.getByTestId('Bob-profile-photo-status-badge')
      expect(badge.className).not.toContain('MuiBadge-invisible')
    })

    it('darkens the header badge when the conversation is offline', () => {
      const result = renderDmHeader(false)
      const badge = result.getByTestId('Bob-profile-photo-status-badge')
      expect(badge.className).toContain('MuiBadge-invisible')
    })

    it('draws no badge at all when presence is not supplied', () => {
      const result = renderDmHeader(undefined)
      expect(result.queryByTestId('Bob-profile-photo-status-badge')).toBeNull()
    })
  })

  describe('accessibility', () => {
    it('should show an accessible button', async () => {
      const mockOpenContextMenu = jest.fn()
      renderComponent(
        <ChannelHeaderComponent
          channelName={'general'}
          channelType={ChannelType.CHANNEL}
          members={[]}
          me={undefined}
          isPublic={true}
          enableContextMenu={true}
          memberCount={1}
          openContextMenu={mockOpenContextMenu}
        />
      )
      const btn = screen.getByRole('button', { name: 'Channel menu' })
      expect(btn).toBeInTheDocument()
      expect(screen.getByLabelText('Channel menu'))
      expect(screen.getByTestId('channelContextMenuButton')).toBeInTheDocument()
      expect(btn.tabIndex).toBe(0)
      await userEvent.tab()
      expect(btn).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      expect(mockOpenContextMenu).toHaveBeenCalled()
    })
  })
})
