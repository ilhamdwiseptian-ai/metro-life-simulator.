using UnityEngine;

namespace MetroLife
{
    // Attach to a UI RectTransform. Reads only touches beginning inside its rect.
    // The returned Y axis is positive upward: top = forward, bottom = backward.
    public sealed class MetroVirtualJoystick : MonoBehaviour
    {
        [SerializeField] private RectTransform joystickArea;
        [SerializeField] private RectTransform knob;
        [SerializeField, Range(0f, 0.4f)] private float deadZone = 0.08f;
        [SerializeField] private float knobTravel = 55f;
        [SerializeField] private MetroPlayerController player;

        private int activeFinger = -1;
        private Vector2 value;

        private void Awake()
        {
            if (!joystickArea) joystickArea = transform as RectTransform;
        }

        private void Update()
        {
            if (activeFinger < 0)
            {
                for (int i = 0; i < Input.touchCount; i++)
                {
                    Touch t = Input.GetTouch(i);
                    if (t.phase == TouchPhase.Began && IsInside(t.position))
                    {
                        activeFinger = t.fingerId;
                        UpdateFromScreen(t.position);
                        break;
                    }
                }
            }
            else
            {
                bool found = false;
                for (int i = 0; i < Input.touchCount; i++)
                {
                    Touch t = Input.GetTouch(i);
                    if (t.fingerId != activeFinger) continue;
                    found = true;
                    if (t.phase == TouchPhase.Ended || t.phase == TouchPhase.Canceled) ResetStick();
                    else UpdateFromScreen(t.position);
                    break;
                }
                if (!found && Input.touchCount == 0) ResetStick();
            }
            if (player) player.SetMoveInput(value);
        }

        private bool IsInside(Vector2 screen)
        {
            return RectTransformUtility.RectangleContainsScreenPoint(joystickArea, screen, null);
        }

        private void UpdateFromScreen(Vector2 screen)
        {
            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(joystickArea, screen, null, out Vector2 local)) return;
            Vector2 half = joystickArea.rect.size * 0.5f;
            Vector2 normalized = new Vector2(local.x / Mathf.Max(1f, half.x), local.y / Mathf.Max(1f, half.y));
            value = Vector2.ClampMagnitude(normalized, 1f);
            if (value.magnitude < deadZone) value = Vector2.zero;
            if (knob) knob.anchoredPosition = value * knobTravel;
        }

        private void ResetStick()
        {
            activeFinger = -1;
            value = Vector2.zero;
            if (knob) knob.anchoredPosition = Vector2.zero;
        }

        private void OnDisable() => ResetStick();
    }
}
